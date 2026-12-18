import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api } from "./api";
import { OUTFITS, OUTFIT_MAP, PACKS, PACK_NAME, type Outfit } from "./catalog";
import { Character } from "./Character";

const FIELDS = actionFields<typeof Actions>();
type Tab = "stage" | "wardrobe" | "shop" | "records";

function localDate(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function App() {
  const queryClient = useQueryClient();
  const state = useQuery({ queryKey: ["state"], queryFn: () => api.getState({}) });
  const [tab, setTab] = useState<Tab>("stage");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState<"all" | "fav" | "owned" | "locked">("all");
  const [packFilter, setPackFilter] = useState<string>("all");
  const [note, setNote] = useState("");
  const [nick, setNick] = useState("");
  const [charName, setCharName] = useState("");
  const [stylePref, setStylePref] = useState("");

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 3200);
    return () => clearTimeout(t);
  }, [notice]);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["state"] });
  const onMsg = (m: string) => { setNotice(m); invalidate(); };
  const onErr = (e: unknown) => setNotice(e instanceof Error ? e.message : "操作失败，请重试");

  const wear = useMutation({ mutationFn: (outfitId: string) => api.wear({ outfitId }), onSuccess: (r) => onMsg(r.message), onError: onErr });
  const fav = useMutation({ mutationFn: (outfitId: string) => api.toggleFavorite({ outfitId }), onSuccess: (r) => onMsg(r.favorited ? "收藏好啦" : "已取消收藏"), onError: onErr });
  const buy = useMutation({ mutationFn: (outfitId: string) => api.buyOutfit({ outfitId }), onSuccess: (r) => onMsg(r.message), onError: onErr });
  const buyPack = useMutation({ mutationFn: (packId: string) => api.buyPack({ packId }), onSuccess: (r) => onMsg(r.message), onError: onErr });
  const checkin = useMutation({ mutationFn: () => api.checkin({ date: localDate() }), onSuccess: (r) => onMsg(r.message), onError: onErr });
  const record = useMutation({
    mutationFn: (outfitId: string) => api.recordToday({ date: localDate(), outfitId, note: note.trim() }),
    onSuccess: (r) => { onMsg(r.message); setNote(""); }, onError: onErr,
  });
  const delRecord = useMutation({ mutationFn: (id: number) => api.deleteRecord({ id }), onSuccess: () => onMsg("记录已删除"), onError: onErr });
  const saveProfile = useMutation({
    mutationFn: (v: { nickname: string; charName: string; stylePref: string }) =>
      api.saveProfile({ nickname: v.nickname.trim(), charName: v.charName.trim(), stylePref: v.stylePref }),
    onSuccess: () => onMsg("资料保存好啦，开始换装吧"), onError: onErr,
  });
  const loadEx = useMutation({ mutationFn: () => api.loadExamples({ today: localDate() }), onSuccess: (r) => onMsg(r.message), onError: onErr });
  const clearEx = useMutation({ mutationFn: () => api.clearExamples({}), onSuccess: (r) => onMsg(r.message), onError: onErr });

  const data = state.data;
  const ownedSet = useMemo(() => new Set(data?.owned ?? []), [data]);
  const favSet = useMemo(() => new Set(data?.favorites ?? []), [data]);
  const isOwned = (o: Outfit) => o.price === 0 || ownedSet.has(o.id);
  const current = OUTFIT_MAP.get(data?.profile.currentOutfitId ?? "f01") ?? OUTFITS[0]!;
  const today = localDate();
  const todayRecord = data?.records.find((r) => r.date === today);
  const checkedIn = data?.profile.lastCheckinDate === today;
  const ownedCount = OUTFITS.filter(isOwned).length;

  const visible = OUTFITS.filter((o) => {
    if (packFilter !== "all" && o.pack !== packFilter) return false;
    if (filter === "fav") return favSet.has(o.id);
    if (filter === "owned") return isOwned(o);
    if (filter === "locked") return !isOwned(o);
    return true;
  });

  const randomWear = () => {
    const pool = OUTFITS.filter((o) => isOwned(o) && o.id !== current.id);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) wear.mutate(pick.id);
  };

  if (state.isPending) return <div className="min-h-screen bg-[var(--bg)] p-8 text-center text-[var(--dim)]">正在打开衣柜…</div>;
  if (state.error || !data) return (
    <div className="min-h-screen bg-[var(--bg)] p-8 text-center text-[var(--text)]">
      <p>衣柜没打开，请重试。</p>
      <button type="button" className="mt-4 rounded-full bg-[var(--accent)] px-5 py-2 font-bold text-[var(--on-accent)]" onClick={() => state.refetch()}>重新打开</button>
    </div>
  );

  const p = data.profile;
  const displayChar = p.charName || "小村民";

  const outfitCard = (o: Outfit) => {
    const owned = isOwned(o);
    const isCurrent = current.id === o.id;
    return (
      <div key={o.id} className={`rounded-[var(--radius)] border-2 bg-[var(--surface)] p-3 ${isCurrent ? "border-[var(--accent)]" : "border-[var(--border)]"}`}>
        <div className="relative mx-auto h-36 w-28 rounded-2xl" style={{ background: `linear-gradient(180deg, ${o.accent}33, ${o.top}44)` }}>
          <Character outfit={o} />
          {!owned && <span className="absolute right-1 top-1 rounded-full bg-black/55 px-2 py-0.5 text-xs font-bold text-white">{o.price} 金币</span>}
          {isCurrent && <span className="absolute left-1 top-1 rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs font-bold text-[var(--on-accent)]">穿着中</span>}
        </div>
        <div className="mt-2 flex items-start justify-between gap-1">
          <div>
            <div className="font-bold leading-tight">{o.name}</div>
            <div className="text-xs text-[var(--dim)]">{PACK_NAME[o.pack]}{o.price === 0 ? " · 免费" : owned ? " · 已拥有" : ""}</div>
          </div>
          <button type="button" aria-label={`${favSet.has(o.id) ? "取消收藏" : "收藏"}${o.name}`}
            className={`shrink-0 rounded-full px-2 text-xl leading-none ${favSet.has(o.id) ? "text-[#E05B7A]" : "text-[var(--dim)]"}`}
            onClick={() => fav.mutate(o.id)}>{favSet.has(o.id) ? "♥" : "♡"}</button>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{o.desc}</p>
        {owned ? (
          <button type="button" disabled={isCurrent || wear.isPending}
            className="mt-2 w-full rounded-full bg-[var(--accent)] py-2 font-bold text-[var(--on-accent)] disabled:opacity-45"
            onClick={() => wear.mutate(o.id)}>{isCurrent ? "正穿着这套" : "穿上这套"}</button>
        ) : (
          <button type="button" disabled={buy.isPending}
            className="mt-2 w-full rounded-full bg-[var(--pink)] py-2 font-bold text-white disabled:opacity-45"
            onClick={() => buy.mutate(o.id)}>买下 · {o.price} 金币</button>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-3">
        {/* top bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="text-sm text-[var(--dim)]">{p.nickname ? `${p.nickname} 的小店` : "欢迎来到小店"}</div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-sm font-bold" aria-label={`金币 ${p.coins}`}>🪙 {p.coins}</span>
            <button type="button" disabled={checkedIn || checkin.isPending}
              className="rounded-full bg-[var(--wood)] px-3 py-1 text-sm font-bold text-white disabled:opacity-45"
              onClick={() => checkin.mutate()}>{checkedIn ? "今日已签到" : "签到 +150"}</button>
          </div>
        </div>

        {tab === "stage" && (
          <section aria-label="试衣间">
            <div className="relative mt-3 overflow-hidden rounded-[28px] border-2 border-[var(--border)]"
              style={{ background: `linear-gradient(180deg, ${current.accent}40 0%, var(--surface) 62%)` }}>
              <div className="absolute left-4 top-4 rounded-2xl bg-[var(--surface)]/85 px-3 py-2">
                <div className="text-xs text-[var(--dim)]">{displayChar} 今天穿</div>
                <div className="text-xl font-black">{current.name}</div>
                <div className="text-xs text-[var(--dim)]">{PACK_NAME[current.pack]}</div>
              </div>
              <button type="button" aria-label={`${favSet.has(current.id) ? "取消收藏" : "收藏"}当前穿搭`}
                className={`absolute right-4 top-4 rounded-full bg-[var(--surface)]/85 px-3 py-1 text-2xl ${favSet.has(current.id) ? "text-[#E05B7A]" : "text-[var(--dim)]"}`}
                onClick={() => fav.mutate(current.id)}>{favSet.has(current.id) ? "♥" : "♡"}</button>
              <div className="mx-auto h-[380px] w-[290px] max-w-[80vw] pt-10">
                <Character outfit={current} label={`${displayChar}穿着${current.name}`} />
              </div>
              <div className="mx-auto -mt-6 mb-5 h-8 w-56 rounded-[50%] bg-[var(--wood)] opacity-70" aria-hidden />
              <p className="absolute bottom-16 left-0 right-0 text-center text-sm text-[var(--dim)]">{current.desc}</p>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <button type="button" className="rounded-full bg-[var(--accent)] py-3 font-black text-[var(--on-accent)]" onClick={randomWear}>🎲 随机换装</button>
              <button type="button" className="rounded-full border-2 border-[var(--accent)] bg-[var(--surface)] py-3 font-black" onClick={() => setTab("wardrobe")}>去衣柜挑</button>
              <button type="button" className="rounded-full border-2 border-[var(--pink)] bg-[var(--surface)] py-3 font-black" onClick={() => setTab("shop")}>逛服装店</button>
            </div>

            <div className="mt-5 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="font-black">今日穿搭记录</div>
              {todayRecord ? (
                <p className="mt-1 text-sm text-[var(--dim)]">
                  今天已记录：<b className="text-[var(--text)]">{OUTFIT_MAP.get(todayRecord.outfitId)?.name ?? todayRecord.outfitId}</b>
                  {todayRecord.note ? ` · ${todayRecord.note}` : ""}。换了新造型可以重新记录覆盖。
                </p>
              ) : (
                <p className="mt-1 text-sm text-[var(--dim)]">把今天这身记下来，首次记录奖励 30 金币。</p>
              )}
              <div className="mt-3 flex gap-2">
                <input {...FIELDS.recordToday.note} aria-label="今日穿搭心情" placeholder="一句心情，如：去海边啦"
                  className="min-w-0 flex-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2"
                  value={note} onChange={(e) => setNote(e.target.value)} />
                <button type="button" disabled={record.isPending}
                  className="shrink-0 rounded-full bg-[var(--pink)] px-4 py-2 font-black text-white disabled:opacity-45"
                  onClick={() => record.mutate(current.id)}>{todayRecord ? "更新记录" : "记录今天"}</button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 text-center">
              {[
                [`${ownedCount} / 36`, "已拥有穿搭"],
                [`${favSet.size}`, "收藏"],
                [`${data.records.length}`, "穿搭记录"],
              ].map(([v, l]) => (
                <div key={l} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] py-3">
                  <div className="text-xl font-black">{v}</div><div className="text-xs text-[var(--dim)]">{l}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === "wardrobe" && (
          <section aria-label="衣柜">
            <h2 className="mt-3 text-2xl font-black">衣柜 · 36 套穿搭</h2>
            <p className="mt-1 text-sm text-[var(--dim)]">基础衣柜 12 套免费穿，主题包在服装店用金币解锁。点「穿上这套」一键换装。</p>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="按状态筛选">
              {([["all", "全部"], ["fav", "♥ 收藏"], ["owned", "已拥有"], ["locked", "未拥有"]] as const).map(([v, l]) => (
                <button key={v} type="button" aria-pressed={filter === v}
                  className={`rounded-full px-4 py-1.5 font-bold ${filter === v ? "bg-[var(--accent)] text-[var(--on-accent)]" : "border border-[var(--border)] bg-[var(--surface)]"}`}
                  onClick={() => setFilter(v)}>{l}</button>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="按系列筛选">
              {[["all", "全部系列"], ["free", "基础衣柜"], ...PACKS.map((x) => [x.id, x.name] as const)].map(([v, l]) => (
                <button key={v} type="button" aria-pressed={packFilter === v}
                  className={`rounded-full px-3 py-1 text-sm font-bold ${packFilter === v ? "bg-[var(--wood)] text-white" : "border border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"}`}
                  onClick={() => setPackFilter(v)}>{l}</button>
              ))}
            </div>
            {visible.length === 0 ? (
              <p className="mt-8 text-center text-[var(--dim)]">这个筛选下还没有穿搭，换个筛选看看吧。</p>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">{visible.map(outfitCard)}</div>
            )}
          </section>
        )}

        {tab === "shop" && (
          <section aria-label="服装店">
            <h2 className="mt-3 text-2xl font-black">服装店</h2>
            <p className="mt-1 text-sm text-[var(--dim)]">
              金币靠每日签到（+150）和记录今日穿搭（+30）赚。整包买比单买划算，已单买过的会自动折价。
              {p.stylePref ? ` 你偏好「${p.stylePref}」风格，可以先看看对应主题包。` : ""}
            </p>
            <div className="mt-4 space-y-3">
              {PACKS.map((pack) => {
                const items = OUTFITS.filter((o) => o.pack === pack.id);
                const missing = items.filter((o) => !isOwned(o));
                const price = missing.length === 0 ? 0 : Math.round(pack.price * (missing.length / items.length));
                return (
                  <div key={pack.id} className="rounded-[var(--radius)] border-2 bg-[var(--surface)] p-4" style={{ borderColor: pack.color }}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-lg font-black">{pack.name}</div>
                        <div className="text-sm text-[var(--dim)]">{pack.desc}</div>
                        <div className="mt-1 text-xs text-[var(--dim)]">已拥有 {items.length - missing.length} / {items.length} 套</div>
                      </div>
                      {missing.length === 0 ? (
                        <span className="shrink-0 rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-accent)]">全部拥有</span>
                      ) : (
                        <button type="button" disabled={buyPack.isPending}
                          className="shrink-0 rounded-full px-4 py-2 font-black text-white disabled:opacity-45" style={{ background: pack.color }}
                          onClick={() => buyPack.mutate(pack.id)}>买整包 · {price} 金币</button>
                      )}
                    </div>
                    <div className="mt-3 flex gap-2">
                      {items.map((o) => (
                        <div key={o.id} className={`h-20 flex-1 rounded-xl ${isOwned(o) ? "" : "opacity-55 grayscale-[35%]"}`}
                          style={{ background: `${o.accent}30` }} title={o.name}>
                          <Character outfit={o} />
                        </div>
                      ))}
                    </div>
                    <div className="mt-1 flex gap-2 text-center text-[11px] text-[var(--dim)]">
                      {items.map((o) => <div key={o.id} className="flex-1 truncate">{o.name}</div>)}
                    </div>
                  </div>
                );
              })}
            </div>
            <h3 className="mt-6 text-lg font-black">单买一件</h3>
            {OUTFITS.filter((o) => !isOwned(o)).length === 0 ? (
              <p className="mt-2 text-[var(--dim)]">36 套全部集齐啦，衣柜大满贯！</p>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {OUTFITS.filter((o) => !isOwned(o)).map(outfitCard)}
              </div>
            )}
          </section>
        )}

        {tab === "records" && (
          <section aria-label="记录与资料">
            <h2 className="mt-3 text-2xl font-black">穿搭日记</h2>
            {data.records.length === 0 ? (
              <p className="mt-3 rounded-[var(--radius)] border border-dashed border-[var(--border)] bg-[var(--surface)] p-5 text-center text-[var(--dim)]">
                还没有记录。去试衣间换好一身，点「记录今天」写下第一天。
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {data.records.map((r) => {
                  const o = OUTFIT_MAP.get(r.outfitId);
                  return (
                    <div key={r.id} className="flex items-center gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
                      <div className="h-16 w-12 shrink-0 rounded-xl" style={{ background: o ? `${o.accent}30` : undefined }}>
                        {o && <Character outfit={o} />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold">{r.date}{r.date === today ? " · 今天" : ""} · {o?.name ?? r.outfitId}
                          {r.isExample && <span className="ml-2 rounded-full bg-[var(--wood)] px-2 py-0.5 text-xs font-bold text-white">示例</span>}
                        </div>
                        <div className="truncate text-sm text-[var(--dim)]">{r.note || "（没写心情）"}</div>
                      </div>
                      {o && isOwned(o) && (
                        <button type="button" className="shrink-0 rounded-full border border-[var(--accent)] px-3 py-1 text-sm font-bold"
                          onClick={() => wear.mutate(o.id)}>再穿这套</button>
                      )}
                      <button type="button" aria-label={`删除 ${r.date} 的记录`}
                        className="shrink-0 rounded-full px-2 text-[var(--dim)]" onClick={() => delRecord.mutate(r.id)}>✕</button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="font-black">我的资料</div>
              <label className="mt-3 block text-sm font-bold" htmlFor="nick2">你的昵称</label>
              <input id="nick2" {...FIELDS.saveProfile.nickname} className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
                placeholder={p.nickname || "例如：小林"} value={nick} onChange={(e) => setNick(e.target.value)} />
              <label className="mt-3 block text-sm font-bold" htmlFor="char2">角色名</label>
              <input id="char2" {...FIELDS.saveProfile.charName} className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
                placeholder={p.charName || "例如：小暖"} value={charName} onChange={(e) => setCharName(e.target.value)} />
              <div className="mt-3 text-sm font-bold">风格偏好{p.stylePref ? `（当前：${p.stylePref}）` : ""}</div>
              <div className="mt-1 flex flex-wrap gap-2">
                {["甜美", "清新日常", "森系", "星空梦境", "海岛度假", "都喜欢"].map((s) => (
                  <button key={s} type="button" aria-pressed={stylePref === s}
                    className={`rounded-full px-3 py-1 text-sm font-bold ${stylePref === s ? "bg-[var(--accent)] text-[var(--on-accent)]" : "border border-[var(--border)]"}`}
                    onClick={() => setStylePref(s)}>{s}</button>
                ))}
              </div>
              <button type="button" disabled={saveProfile.isPending}
                className="mt-4 rounded-full bg-[var(--accent)] px-5 py-2 font-black text-[var(--on-accent)] disabled:opacity-45"
                onClick={() => saveProfile.mutate({ nickname: nick || p.nickname, charName: charName || p.charName, stylePref: stylePref || p.stylePref })}>
                保存资料</button>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
                <button type="button" className="rounded-full border border-[var(--border)] px-4 py-1.5 text-sm font-bold" onClick={() => loadEx.mutate()}>载入示例数据</button>
                {data.hasExamples && (
                  <button type="button" className="rounded-full border border-[#E05B7A] px-4 py-1.5 text-sm font-bold text-[#E05B7A]" onClick={() => clearEx.mutate()}>一键清空示例</button>
                )}
              </div>
              <p className="mt-2 text-xs text-[var(--dim)]">示例收藏与记录都标着「示例」，清空不影响你自己的数据。</p>
            </div>
          </section>
        )}
      </main>

      {/* bottom nav */}
      <nav aria-label="主导航" className="fixed bottom-0 left-0 right-0 border-t border-[var(--border)] bg-[var(--surface)]/95 pb-safe backdrop-blur">
        <div className="mx-auto grid max-w-3xl grid-cols-4">
          {([["stage", "试衣间", "🪞"], ["wardrobe", "衣柜", "👗"], ["shop", "服装店", "🛍"], ["records", "日记", "📔"]] as const).map(([v, l, icon]) => (
            <button key={v} type="button" aria-pressed={tab === v}
              className={`py-2.5 text-sm font-black ${tab === v ? "text-[var(--accent)]" : "text-[var(--dim)]"}`}
              onClick={() => setTab(v)}>
              <span aria-hidden className="block text-lg leading-none">{icon}</span>{l}
            </button>
          ))}
        </div>
      </nav>

      {notice && (
        <div role="status" className="fixed bottom-24 left-1/2 z-40 -translate-x-1/2 rounded-full bg-[var(--text)] px-5 py-2.5 font-bold text-[var(--bg)] shadow-lg">
          {notice}
        </div>
      )}

      {/* onboarding */}
      {!p.onboarded && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label="欢迎来到衣柜换装店">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[24px] bg-[var(--surface)] p-5 text-[var(--text)]">
            <div className="text-sm text-[var(--dim)]">欢迎来到</div>
            <h2 className="text-2xl font-black">衣柜换装店</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
              给你的小角色开一家衣柜：36 套穿搭一键换装、收藏喜欢的、用金币在服装店解锁糖果、海岛、星空、森林主题包，还能记录每天穿了什么。先花半分钟填你的信息，之后随时能在「日记」页改。
            </p>
            <label className="mt-4 block text-sm font-bold" htmlFor="nick">你的昵称</label>
            <input id="nick" {...FIELDS.saveProfile.nickname} className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
              placeholder="例如：小林" value={nick} onChange={(e) => setNick(e.target.value)} />
            <label className="mt-3 block text-sm font-bold" htmlFor="char">角色名</label>
            <input id="char" {...FIELDS.saveProfile.charName} className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
              placeholder="例如：小暖" value={charName} onChange={(e) => setCharName(e.target.value)} />
            <div className="mt-3 text-sm font-bold">喜欢的风格</div>
            <div className="mt-1 flex flex-wrap gap-2">
              {["甜美", "清新日常", "森系", "星空梦境", "海岛度假", "都喜欢"].map((s) => (
                <button key={s} type="button" aria-pressed={stylePref === s}
                  className={`rounded-full px-3 py-1 text-sm font-bold ${stylePref === s ? "bg-[var(--accent)] text-[var(--on-accent)]" : "border border-[var(--border)]"}`}
                  onClick={() => setStylePref(s)}>{s}</button>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" disabled={saveProfile.isPending}
                className="rounded-full bg-[var(--accent)] px-5 py-2.5 font-black text-[var(--on-accent)] disabled:opacity-45"
                onClick={() => saveProfile.mutate({ nickname: nick, charName, stylePref })}>保存并开始</button>
              <button type="button" className="rounded-full border border-[var(--border)] px-4 py-2.5 font-bold" onClick={() => loadEx.mutate()}>载入示例看看</button>
              <button type="button" className="rounded-full px-3 py-2.5 font-bold text-[var(--dim)]"
                onClick={() => saveProfile.mutate({ nickname: "", charName: "", stylePref: "" })}>先逛逛，跳过</button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">开局送 900 金币，够买一个主题包。示例数据都标着「示例」，看懂用法后可在「日记」页一键清空。</p>
          </div>
        </div>
      )}
    </div>
  );
}
