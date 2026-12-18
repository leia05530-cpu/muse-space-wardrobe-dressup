export type Pattern = "plain" | "dots" | "stripes" | "check" | "star" | "heart" | "flower";
export type Accessory = "bow" | "hat" | "cap" | "glasses" | "flower" | "star" | "none";
export type Hair = "long" | "bun" | "twin" | "short" | "pony";

export interface Outfit {
  id: string;
  name: string;
  pack: string; // 'free' or pack id
  desc: string;
  price: number; // 0 = free
  hair: string;
  hairStyle: Hair;
  top: string;
  bottom: string;
  shoes: string;
  accent: string;
  pattern: Pattern;
  accessory: Accessory;
  dress: boolean;
}

export interface Pack {
  id: string;
  name: string;
  desc: string;
  price: number;
  color: string;
}

export const PACKS: Pack[] = [
  { id: "candy", name: "糖果换装包", desc: "棒棒糖、棉花糖、软糖……甜度拉满的 6 套", price: 680, color: "#F49AC1" },
  { id: "island", name: "海岛度假包", desc: "椰林、珊瑚与落日海滩，夏天的 6 套", price: 720, color: "#4FB3C9" },
  { id: "star", name: "星空梦境包", desc: "银河、月亮与极光，夜里发光的 6 套", price: 820, color: "#7B6FD6" },
  { id: "forest", name: "森林野餐包", desc: "蘑菇、橡果与花环，森系治愈 6 套", price: 700, color: "#5BAE8A" },
];

export const PACK_NAME: Record<string, string> = {
  free: "基础衣柜",
  candy: "糖果换装包",
  island: "海岛度假包",
  star: "星空梦境包",
  forest: "森林野餐包",
};

const o = (x: Outfit) => x;

export const OUTFITS: Outfit[] = [
  // 基础衣柜 12 套（免费）
  o({ id:"f01", name:"薄荷日常", pack:"free", desc:"薄荷绿短袖配牛仔短裤，清清爽爽", price:0, hair:"#6B4A2F", hairStyle:"pony", top:"#7FD1B0", bottom:"#5B84B8", shoes:"#FFFFFF", accent:"#2F8F6E", pattern:"plain", accessory:"cap", dress:false }),
  o({ id:"f02", name:"奶油针织", pack:"free", desc:"奶油色针织衫，软乎乎的午后", price:0, hair:"#8A5A3B", hairStyle:"long", top:"#F6E3C1", bottom:"#C89B6D", shoes:"#A9744F", accent:"#E0A458", pattern:"stripes", accessory:"bow", dress:false }),
  o({ id:"f03", name:"晴空衬衫", pack:"free", desc:"晴空蓝衬衫配白裙，风一吹就飘", price:0, hair:"#3E3A4D", hairStyle:"long", top:"#7EC8E3", bottom:"#FFFFFF", shoes:"#F49AC1", accent:"#3E8FB8", pattern:"plain", accessory:"flower", dress:false }),
  o({ id:"f04", name:"草莓牛奶", pack:"free", desc:"粉白草莓裙，甜而不腻", price:0, hair:"#7A4A35", hairStyle:"twin", top:"#FBD3E0", bottom:"#F49AC1", shoes:"#E05B7A", accent:"#E05B7A", pattern:"heart", accessory:"bow", dress:true }),
  o({ id:"f05", name:"柠檬汽水", pack:"free", desc:"柠檬黄上衣，冒着气泡的夏天", price:0, hair:"#5A4632", hairStyle:"bun", top:"#F9E06B", bottom:"#FFFFFF", shoes:"#F2B84B", accent:"#E89B2E", pattern:"dots", accessory:"star", dress:false }),
  o({ id:"f06", name:"葡萄苏打", pack:"free", desc:"葡萄紫连衣裙，微醺的紫色", price:0, hair:"#4A3560", hairStyle:"long", top:"#B79CE0", bottom:"#8E6FC9", shoes:"#6B4FA1", accent:"#FFFFFF", pattern:"dots", accessory:"star", dress:true }),
  o({ id:"f07", name:"抹茶拿铁", pack:"free", desc:"抹茶绿配米白，茶香四溢", price:0, hair:"#4E5D43", hairStyle:"bun", top:"#9DBE8C", bottom:"#F3EBD8", shoes:"#7A9B6D", accent:"#5F7F52", pattern:"plain", accessory:"flower", dress:false }),
  o({ id:"f08", name:"海盐条纹", pack:"free", desc:"蓝白条纹海魂衫，海边标配", price:0, hair:"#2F4A5E", hairStyle:"short", top:"#FFFFFF", bottom:"#3E6E9E", shoes:"#E05B5B", accent:"#3E6E9E", pattern:"stripes", accessory:"hat", dress:false }),
  o({ id:"f09", name:"樱桃格纹", pack:"free", desc:"红白格纹裙，野餐篮已备好", price:0, hair:"#6E3B2E", hairStyle:"twin", top:"#FFFFFF", bottom:"#E05B5B", shoes:"#B83A3A", accent:"#E05B5B", pattern:"check", accessory:"bow", dress:true }),
  o({ id:"f10", name:"向日葵", pack:"free", desc:"向日葵黄裙，追着太阳跑", price:0, hair:"#8A5A2B", hairStyle:"long", top:"#FBD35B", bottom:"#F2A93B", shoes:"#C97A2B", accent:"#FFF3C4", pattern:"flower", accessory:"hat", dress:true }),
  o({ id:"f11", name:"云朵白裙", pack:"free", desc:"蓬松白裙，像踩在云上", price:0, hair:"#9B8B7A", hairStyle:"bun", top:"#FFFFFF", bottom:"#F1E9F7", shoes:"#C9B8E8", accent:"#B79CE0", pattern:"dots", accessory:"flower", dress:true }),
  o({ id:"f12", name:"焦糖拿铁", pack:"free", desc:"焦糖棕套装，咖啡馆窗边座", price:0, hair:"#5C3D2E", hairStyle:"pony", top:"#C98A5B", bottom:"#7A4A35", shoes:"#4E3226", accent:"#F6E3C1", pattern:"stripes", accessory:"glasses", dress:false }),

  // 糖果换装包
  o({ id:"c01", name:"棒棒糖粉", pack:"candy", desc:"粉白旋涡裙，转起来像棒棒糖", price:180, hair:"#B85C7A", hairStyle:"twin", top:"#FBD3E0", bottom:"#F2789F", shoes:"#E05B7A", accent:"#FFFFFF", pattern:"dots", accessory:"bow", dress:true }),
  o({ id:"c02", name:"薄荷糖", pack:"candy", desc:"清凉薄荷绿，含一颗在嘴里", price:160, hair:"#3E7A63", hairStyle:"short", top:"#A8E6CF", bottom:"#FFFFFF", shoes:"#5BAE8A", accent:"#2F8F6E", pattern:"stripes", accessory:"cap", dress:false }),
  o({ id:"c03", name:"棉花糖", pack:"candy", desc:"粉蓝渐变蓬蓬裙，云朵口感", price:200, hair:"#C98BB8", hairStyle:"bun", top:"#FBD3E0", bottom:"#B8E3F2", shoes:"#F49AC1", accent:"#FFFFFF", pattern:"heart", accessory:"star", dress:true }),
  o({ id:"c04", name:"糖霜蓝", pack:"candy", desc:"糖霜一样的天蓝，撒了糖粒", price:170, hair:"#4A6FA5", hairStyle:"long", top:"#A8D8F0", bottom:"#FFFFFF", shoes:"#7EC8E3", accent:"#FFFFFF", pattern:"dots", accessory:"bow", dress:false }),
  o({ id:"c05", name:"蜜桃软糖", pack:"candy", desc:"蜜桃橙软糖色，Q 弹一整天", price:190, hair:"#A85B3B", hairStyle:"pony", top:"#FBC4A0", bottom:"#F2997A", shoes:"#E06B4A", accent:"#FFF1E6", pattern:"heart", accessory:"flower", dress:true }),
  o({ id:"c06", name:"彩虹糖豆", pack:"candy", desc:"满身彩虹糖豆，走到哪甜到哪", price:240, hair:"#7A4A8E", hairStyle:"twin", top:"#FFFFFF", bottom:"#F49AC1", shoes:"#7EC8E3", accent:"#F9E06B", pattern:"dots", accessory:"star", dress:true }),

  // 海岛度假包
  o({ id:"i01", name:"椰林海风", pack:"island", desc:"椰子绿花衬衫，海风吹满袖", price:190, hair:"#4E3A28", hairStyle:"short", top:"#7FD1B0", bottom:"#F6E3C1", shoes:"#C89B6D", accent:"#FFFFFF", pattern:"flower", accessory:"hat", dress:false }),
  o({ id:"i02", name:"珊瑚礁", pack:"island", desc:"珊瑚粉裙，礁湖里的颜色", price:210, hair:"#8E4A3B", hairStyle:"long", top:"#F6A08C", bottom:"#F2785C", shoes:"#FFFFFF", accent:"#FFE3D6", pattern:"flower", accessory:"flower", dress:true }),
  o({ id:"i03", name:"沙滩排球", pack:"island", desc:"运动背心配短裤，接球去", price:150, hair:"#3B3B3B", hairStyle:"pony", top:"#F9E06B", bottom:"#3E8FB8", shoes:"#FFFFFF", accent:"#E05B5B", pattern:"stripes", accessory:"cap", dress:false }),
  o({ id:"i04", name:"冲浪女孩", pack:"island", desc:"浪花蓝套装，追浪的人", price:180, hair:"#2F5E6E", hairStyle:"pony", top:"#4FB3C9", bottom:"#1F6E8C", shoes:"#FBD35B", accent:"#FFFFFF", pattern:"stripes", accessory:"none", dress:false }),
  o({ id:"i05", name:"贝壳项链", pack:"island", desc:"沙色长裙配贝壳，听海的声音", price:220, hair:"#A87A4A", hairStyle:"long", top:"#F3E2C7", bottom:"#E8CFA8", shoes:"#C89B6D", accent:"#FFFFFF", pattern:"dots", accessory:"flower", dress:true }),
  o({ id:"i06", name:"落日海滩", pack:"island", desc:"橙粉落日裙，天边最后的光", price:230, hair:"#6E3B4A", hairStyle:"bun", top:"#F2997A", bottom:"#E05B7A", shoes:"#FBD35B", accent:"#FFE3C4", pattern:"plain", accessory:"star", dress:true }),

  // 星空梦境包
  o({ id:"s01", name:"银河裙", pack:"star", desc:"深蓝银河裙，星星在裙摆", price:260, hair:"#2E2A4D", hairStyle:"long", top:"#3B3670", bottom:"#241F4D", shoes:"#C9B8E8", accent:"#FBD35B", pattern:"star", accessory:"star", dress:true }),
  o({ id:"s02", name:"月亮睡衣", pack:"star", desc:"月亮黄睡衣，晚安好梦", price:170, hair:"#5A4A6E", hairStyle:"bun", top:"#F6E8B8", bottom:"#E8D69B", shoes:"#F49AC1", accent:"#E8A93B", pattern:"star", accessory:"bow", dress:false }),
  o({ id:"s03", name:"流星", pack:"star", desc:"紫色流星裙，许个愿吧", price:240, hair:"#4A3560", hairStyle:"twin", top:"#8E6FC9", bottom:"#5B4396", shoes:"#FBD35B", accent:"#FFFFFF", pattern:"star", accessory:"star", dress:true }),
  o({ id:"s04", name:"星座", pack:"star", desc:"藏蓝星座图，连线成故事", price:250, hair:"#23233D", hairStyle:"short", top:"#2E3560", bottom:"#1C2145", shoes:"#FFFFFF", accent:"#A8D8F0", pattern:"star", accessory:"glasses", dress:false }),
  o({ id:"s05", name:"极光", pack:"star", desc:"绿紫极光裙，北境的光", price:260, hair:"#2E5E52", hairStyle:"long", top:"#5FD1B0", bottom:"#7B6FD6", shoes:"#2E3560", accent:"#D6FFF0", pattern:"plain", accessory:"flower", dress:true }),
  o({ id:"s06", name:"梦境云", pack:"star", desc:"雾紫云朵裙，梦里飘着走", price:200, hair:"#8E7AB8", hairStyle:"bun", top:"#DCD2F2", bottom:"#B8A8E0", shoes:"#FFFFFF", accent:"#FFFFFF", pattern:"dots", accessory:"bow", dress:true }),

  // 森林野餐包
  o({ id:"w01", name:"蘑菇伞", pack:"forest", desc:"红蘑菇波点裙，森林小精灵", price:200, hair:"#7A3B2E", hairStyle:"twin", top:"#FFFFFF", bottom:"#E05B5B", shoes:"#8A5A3B", accent:"#FFFFFF", pattern:"dots", accessory:"hat", dress:true }),
  o({ id:"w02", name:"苔藓绿", pack:"forest", desc:"苔藓绿套装，雨后森林味", price:170, hair:"#3E5238", hairStyle:"short", top:"#7A9B6D", bottom:"#5F7F52", shoes:"#6B4A2F", accent:"#D8E8C8", pattern:"plain", accessory:"cap", dress:false }),
  o({ id:"w03", name:"野餐格", pack:"forest", desc:"绿白格纹裙，铺开野餐布", price:190, hair:"#6B4A2F", hairStyle:"pony", top:"#FFFFFF", bottom:"#5BAE8A", shoes:"#E05B5B", accent:"#5BAE8A", pattern:"check", accessory:"bow", dress:true }),
  o({ id:"w04", name:"小鹿", pack:"forest", desc:"小鹿棕裙，斑点在裙摆跳", price:230, hair:"#8A5A3B", hairStyle:"bun", top:"#C98A5B", bottom:"#A9744F", shoes:"#6B4A2F", accent:"#FFF3E0", pattern:"dots", accessory:"flower", dress:true }),
  o({ id:"w05", name:"橡果", pack:"forest", desc:"橡果棕绿配，秋天的口袋", price:180, hair:"#5C4632", hairStyle:"long", top:"#A8C686", bottom:"#8A6B45", shoes:"#5C4632", accent:"#F6E3C1", pattern:"plain", accessory:"hat", dress:false }),
  o({ id:"w06", name:"花环", pack:"forest", desc:"白裙配花环，春日祭典", price:210, hair:"#A87A4A", hairStyle:"long", top:"#FFFFFF", bottom:"#FBD3E0", shoes:"#7A9B6D", accent:"#F49AC1", pattern:"flower", accessory:"flower", dress:true }),
];

export const OUTFIT_MAP = new Map(OUTFITS.map((x) => [x.id, x]));
