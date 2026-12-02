// shops.json을 타입과 함께 불러오는 곳. 화면에서는 이 파일만 import 해요.
import raw from './shops.json';
import type { Shop } from './types';

export const shops = raw as Shop[];

export function findShop(id: string | undefined): Shop | undefined {
  return shops.find((s) => s.id === id);
}
