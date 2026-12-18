import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { desc, eq } from "drizzle-orm";
import * as schema from "./schema";

// Server-side price book (mirrors client catalog ids/prices).
const FREE = ["f01","f02","f03","f04","f05","f06","f07","f08","f09","f10","f11","f12"];
const PRICES: Record<string, number> = {
  c01:180,c02:160,c03:200,c04:170,c05:190,c06:240,
  i01:190,i02:210,i03:150,i04:180,i05:220,i06:230,
  s01:260,s02:170,s03:240,s04:250,s05:260,s06:200,
  w01:200,w02:170,w03:190,w04:230,w05:180,w06:210,
};
const PACKS: Record<string, { price: number; outfits: string[] }> = {
  candy: { price: 680, outfits: ["c01","c02","c03","c04","c05","c06"] },
  island: { price: 720, outfits: ["i01","i02","i03","i04","i05","i06"] },
  star: { price: 820, outfits: ["s01","s02","s03","s04","s05","s06"] },
  forest: { price: 700, outfits: ["w01","w02","w03","w04","w05","w06"] },
};
const ALL = new Set([...FREE, ...Object.keys(PRICES)]);

async function ensureProfile(ctx: Ctx) {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.profile).where(eq(schema.profile.id, 1));
  if (rows[0]) return rows[0];
  const [row] = await db.insert(schema.profile).values({ id: 1 }).returning();
  if (!row) throw new Error("初始化失败");
  return row;
}
async function ownedSet(ctx: Ctx) {
  const rows = await ctx.db<typeof schema>().select().from(schema.owned);
  return new Set(rows.map((r) => r.outfitId));
}
function canWear(id: string, owned: Set<string>) {
  return FREE.includes(id) || owned.has(id);
}

const stateResponse = z.object({
  profile: z.object({
    nickname: z.string(), charName: z.string(), stylePref: z.string(),
    onboarded: z.boolean(), coins: z.number(), currentOutfitId: z.string(),
    lastCheckinDate: z.string(),
  }),
  favorites: z.array(z.string()),
  owned: z.array(z.string()),
  records: z.array(z.object({
    id: z.number(), date: z.string(), outfitId: z.string(),
    note: z.string(), isExample: z.boolean(),
  })),
  hasExamples: z.boolean(),
});

async function loadState(ctx: Ctx): Promise<z.infer<typeof stateResponse>> {
  const db = ctx.db<typeof schema>();
  const p = await ensureProfile(ctx);
  const favs = await db.select().from(schema.favorites);
  const own = await db.select().from(schema.owned);
  const recs = await db.select().from(schema.dailyRecords).orderBy(desc(schema.dailyRecords.date)).limit(90);
  return {
    profile: {
      nickname: p.nickname, charName: p.charName, stylePref: p.stylePref,
      onboarded: p.onboarded === 1, coins: p.coins,
      currentOutfitId: p.currentOutfitId, lastCheckinDate: p.lastCheckinDate,
    },
    favorites: favs.map((f) => f.outfitId),
    owned: own.map((o) => o.outfitId),
    records: recs.map((r) => ({ id: r.id, date: r.date, outfitId: r.outfitId, note: r.note, isExample: r.isExample === 1 })),
    hasExamples: favs.some((f) => f.isExample === 1) || recs.some((r) => r.isExample === 1),
  };
}

const okCoins = z.object({ ok: z.boolean(), message: z.string(), coins: z.number() });

export const Actions = {
  getState: defineAction({
    description: "读取衣柜状态：资料、金币、收藏、已拥有穿搭与今日穿搭记录。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx) { return loadState(ctx); },
  }),

  saveProfile: defineAction({
    description: "保存昵称、角色名与风格偏好，并完成首次引导。",
    request: z.object({
      nickname: z.string().trim().max(20),
      charName: z.string().trim().max(20),
      stylePref: z.string().trim().max(30),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      await ensureProfile(ctx);
      await ctx.db<typeof schema>().update(schema.profile)
        .set({ nickname: args.nickname, charName: args.charName, stylePref: args.stylePref, onboarded: 1, updatedAt: new Date() })
        .where(eq(schema.profile.id, 1));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  wear: defineAction({
    description: "一键换装：把已拥有的穿搭穿到角色身上。",
    request: z.object({ outfitId: z.string().min(1) }),
    response: z.object({ ok: z.boolean(), message: z.string() }),
    async handler(ctx, args) {
      if (!ALL.has(args.outfitId)) return { ok: false, message: "这套穿搭不存在" };
      const owned = await ownedSet(ctx);
      if (!canWear(args.outfitId, owned)) return { ok: false, message: "这套还没拥有，去服装店买下它吧" };
      await ensureProfile(ctx);
      await ctx.db<typeof schema>().update(schema.profile)
        .set({ currentOutfitId: args.outfitId, updatedAt: new Date() })
        .where(eq(schema.profile.id, 1));
      ctx.invalidateQueries();
      return { ok: true, message: "换好啦" };
    },
  }),

  toggleFavorite: defineAction({
    description: "收藏或取消收藏一套穿搭。",
    request: z.object({ outfitId: z.string().min(1) }),
    response: z.object({ ok: z.boolean(), favorited: z.boolean() }),
    async handler(ctx, args) {
      if (!ALL.has(args.outfitId)) return { ok: false, favorited: false };
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.favorites).where(eq(schema.favorites.outfitId, args.outfitId));
      if (existing[0]) {
        await db.delete(schema.favorites).where(eq(schema.favorites.outfitId, args.outfitId));
        ctx.invalidateQueries();
        return { ok: true, favorited: false };
      }
      await db.insert(schema.favorites).values({ outfitId: args.outfitId });
      ctx.invalidateQueries();
      return { ok: true, favorited: true };
    },
  }),

  buyOutfit: defineAction({
    description: "用金币在服装店单买一套穿搭。",
    request: z.object({ outfitId: z.string().min(1) }),
    response: okCoins,
    async handler(ctx, args): Promise<z.infer<typeof okCoins>> {
      const p = await ensureProfile(ctx);
      const price = PRICES[args.outfitId];
      if (price === undefined) return { ok: false, message: "这套是免费款，直接穿就好", coins: p.coins };
      const owned = await ownedSet(ctx);
      if (owned.has(args.outfitId)) return { ok: false, message: "已经拥有这套啦", coins: p.coins };
      if (p.coins < price) return { ok: false, message: `金币不够，还差 ${price - p.coins}，先去签到赚金币`, coins: p.coins };
      const db = ctx.db<typeof schema>();
      await db.batch([
        db.insert(schema.owned).values({ outfitId: args.outfitId, source: "buy" }),
        db.update(schema.profile).set({ coins: p.coins - price, currentOutfitId: args.outfitId, updatedAt: new Date() }).where(eq(schema.profile.id, 1)),
      ]);
      ctx.invalidateQueries();
      return { ok: true, message: "买下并换上啦", coins: p.coins - price };
    },
  }),

  buyPack: defineAction({
    description: "用金币购买整个主题换装包，一次解锁包内全部穿搭。",
    request: z.object({ packId: z.string().min(1) }),
    response: okCoins,
    async handler(ctx, args): Promise<z.infer<typeof okCoins>> {
      const p = await ensureProfile(ctx);
      const pack = PACKS[args.packId];
      if (!pack) return { ok: false, message: "这个换装包不存在", coins: p.coins };
      const owned = await ownedSet(ctx);
      const missing = pack.outfits.filter((id) => !owned.has(id));
      if (missing.length === 0) return { ok: false, message: "这个包已经全部拥有啦", coins: p.coins };
      // Prorate if some already owned individually.
      const price = Math.round(pack.price * (missing.length / pack.outfits.length));
      if (p.coins < price) return { ok: false, message: `金币不够，还差 ${price - p.coins}，先去签到赚金币`, coins: p.coins };
      const db = ctx.db<typeof schema>();
      await db.batch([
        db.insert(schema.owned).values(missing.map((outfitId) => ({ outfitId, source: `pack:${args.packId}` }))),
        db.update(schema.profile).set({ coins: p.coins - price, updatedAt: new Date() }).where(eq(schema.profile.id, 1)),
      ]);
      ctx.invalidateQueries();
      return { ok: true, message: `换装包到手，解锁 ${missing.length} 套`, coins: p.coins - price };
    },
  }),

  checkin: defineAction({
    description: "每日签到领取 150 金币，每天一次。",
    request: z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }),
    response: okCoins,
    async handler(ctx, args): Promise<z.infer<typeof okCoins>> {
      const p = await ensureProfile(ctx);
      if (p.lastCheckinDate === args.date) return { ok: false, message: "今天已经签到过啦，明天再来", coins: p.coins };
      await ctx.db<typeof schema>().update(schema.profile)
        .set({ coins: p.coins + 150, lastCheckinDate: args.date, updatedAt: new Date() })
        .where(eq(schema.profile.id, 1));
      ctx.invalidateQueries();
      return { ok: true, message: "签到成功，+150 金币", coins: p.coins + 150 };
    },
  }),

  recordToday: defineAction({
    description: "记录今日穿搭（可附一句心情），首次记录奖励 30 金币。",
    request: z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      outfitId: z.string().min(1),
      note: z.string().trim().max(80),
    }),
    response: okCoins,
    async handler(ctx, args): Promise<z.infer<typeof okCoins>> {
      const p = await ensureProfile(ctx);
      if (!ALL.has(args.outfitId)) return { ok: false, message: "穿搭不存在", coins: p.coins };
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.dailyRecords).where(eq(schema.dailyRecords.date, args.date));
      if (existing[0]) {
        await db.update(schema.dailyRecords)
          .set({ outfitId: args.outfitId, note: args.note, isExample: 0 })
          .where(eq(schema.dailyRecords.date, args.date));
        ctx.invalidateQueries();
        return { ok: true, message: "今日穿搭已更新", coins: p.coins };
      }
      await db.batch([
        db.insert(schema.dailyRecords).values({ date: args.date, outfitId: args.outfitId, note: args.note, rewarded: 1 }),
        db.update(schema.profile).set({ coins: p.coins + 30, updatedAt: new Date() }).where(eq(schema.profile.id, 1)),
      ]);
      ctx.invalidateQueries();
      return { ok: true, message: "记录好啦，+30 金币", coins: p.coins + 30 };
    },
  }),

  deleteRecord: defineAction({
    description: "删除一条穿搭记录。",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      await ctx.db<typeof schema>().delete(schema.dailyRecords).where(eq(schema.dailyRecords.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  loadExamples: defineAction({
    description: "载入标注为示例的收藏与穿搭记录，方便先看懂用法。",
    request: z.object({ today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }),
    response: z.object({ ok: z.boolean(), message: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await ensureProfile(ctx);
      const favs = await db.select().from(schema.favorites);
      const favSet = new Set(favs.map((f) => f.outfitId));
      const exFavs = ["f04", "f10", "f08"].filter((id) => !favSet.has(id));
      const recs = await db.select().from(schema.dailyRecords);
      const recDates = new Set(recs.map((r) => r.date));
      const base = new Date(`${args.today}T00:00:00`);
      const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const exRecs = [
        { offset: 1, outfitId: "f04", note: "示例：去草莓园拍照" },
        { offset: 2, outfitId: "f08", note: "示例：海边散步的一天" },
        { offset: 3, outfitId: "f10", note: "示例：向日葵花田打卡" },
      ].map((r) => {
        const d = new Date(base); d.setDate(d.getDate() - r.offset);
        return { date: fmt(d), outfitId: r.outfitId, note: r.note, isExample: 1, rewarded: 1 };
      }).filter((r) => !recDates.has(r.date));
      if (exFavs.length) await db.insert(schema.favorites).values(exFavs.map((outfitId) => ({ outfitId, isExample: 1 })));
      if (exRecs.length) await db.insert(schema.dailyRecords).values(exRecs);
      await db.update(schema.profile).set({ onboarded: 1, updatedAt: new Date() }).where(eq(schema.profile.id, 1));
      ctx.invalidateQueries();
      return { ok: true, message: "示例已载入，都标着「示例」，可一键清空" };
    },
  }),

  clearExamples: defineAction({
    description: "一键清空所有示例收藏与示例记录，不影响自己的数据。",
    request: z.object({}),
    response: z.object({ ok: z.boolean(), message: z.string() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      await db.batch([
        db.delete(schema.favorites).where(eq(schema.favorites.isExample, 1)),
        db.delete(schema.dailyRecords).where(eq(schema.dailyRecords.isExample, 1)),
      ]);
      ctx.invalidateQueries();
      return { ok: true, message: "示例已清空" };
    },
  }),
} satisfies ActionsModule;
