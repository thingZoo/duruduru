"use server";

import { randomInt } from "node:crypto";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  checkCollectionText,
  KEYWORD_LIMIT_MESSAGE,
  KEYWORD_MAX,
  type CollectionFormState,
} from "./rules";

// 로그인한 사람 확인. 안 했으면 로그인 화면으로
async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");
  return { supabase, userId };
}

// 바뀌지 않는 짧은 주소 코드: 소문자·숫자 6자 (예: k3x9ab, D-07)
const CODE_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789";
function makeShortCode() {
  return Array.from({ length: 6 }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join("");
}

function readText(formData: FormData) {
  return {
    title: String(formData.get("title") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
  };
}

// 컬렉션 한 줄 만들기. 짧은 주소가 우연히 겹치면 새 코드로 다시 시도한다. 실패하면 null
async function insertCollection(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  title: string,
  description: string,
) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, error } = await supabase
      .from("collections")
      .insert({
        owner_id: userId,
        short_code: makeShortCode(),
        title,
        description: description || null,
      })
      .select("id")
      .single();
    if (data) return data.id as number;
    if (error?.code !== "23505") break;
  }
  return null;
}

// [만들기]: 처음엔 비공개. 만들면 편집 화면으로 간다.
export async function createCollection(
  _prev: CollectionFormState,
  formData: FormData,
): Promise<CollectionFormState> {
  const { title, description } = readText(formData);
  const problem = checkCollectionText(title, description);
  if (problem) return { error: problem, title, description };

  const { supabase, userId } = await requireUser();

  const newId = await insertCollection(supabase, userId, title, description);
  if (newId === null) {
    return { error: "만들지 못했어요. 잠시 후 다시 시도해 주세요.", title, description };
  }
  redirect(`/me/collections/${newId}/edit`);
}

// 제목·소개 고치기
export async function updateCollection(
  _prev: CollectionFormState,
  formData: FormData,
): Promise<CollectionFormState> {
  const id = String(formData.get("collectionId") ?? "");
  const { title, description } = readText(formData);
  const problem = checkCollectionText(title, description);
  if (problem) return { error: problem, title, description };
  if (!/^\d+$/.test(id)) return { error: "잘못된 요청이에요.", title, description };

  const { supabase, userId } = await requireUser();
  const { data, error } = await supabase
    .from("collections")
    .update({ title, description: description || null })
    .eq("id", id)
    .eq("owner_id", userId)
    .select("id");
  if (error || !data?.length) {
    return { error: "저장하지 못했어요. 잠시 후 다시 시도해 주세요.", title, description };
  }
  refresh();
  return { error: null, title, description, saved: true };
}

// 체크 상자: 작품 담기(checked) / 빼기. 같은 작품은 두 번 담기지 않는다.
export async function setWorkInCollection(collectionId: number, workId: number, checked: boolean) {
  const { supabase } = await requireUser();
  // 주인이 아니면 DB 권한(RLS)이 막는다
  const { error } = checked
    ? await supabase.from("collection_works").insert({ collection_id: collectionId, work_id: workId })
    : await supabase
        .from("collection_works")
        .delete()
        .eq("collection_id", collectionId)
        .eq("work_id", workId);
  // 이미 담겨 있는 작품(23505)은 성공으로 본다
  if (error && error.code !== "23505") return { error: "저장하지 못했어요. 다시 시도해 주세요." };
  refresh();
  return { error: null };
}

// [컬렉션 지우기]: 지우고 내 서재로
export async function deleteCollection(collectionId: number) {
  const { supabase, userId } = await requireUser();
  const { data, error } = await supabase
    .from("collections")
    .delete()
    .eq("id", collectionId)
    .eq("owner_id", userId)
    .select("id");
  if (error || !data?.length) return { error: "지우지 못했어요. 다시 시도해 주세요." };
  redirect("/me");
}

// 공개·비공개 바꾸기 (S13). 공개로 바꿀 때는 작품이 1개 이상이어야 한다.
export async function setCollectionPublic(collectionId: number, isPublic: boolean) {
  const { supabase, userId } = await requireUser();
  if (isPublic) {
    const { count } = await supabase
      .from("collection_works")
      .select("work_id", { count: "exact", head: true })
      .eq("collection_id", collectionId);
    if (!count) return { error: "작품을 1개 이상 담아야 공개할 수 있어요." };
  }
  const { data, error } = await supabase
    .from("collections")
    .update({ is_public: isPublic })
    .eq("id", collectionId)
    .eq("owner_id", userId)
    .select("id");
  if (error || !data?.length) return { error: "바꾸지 못했어요. 다시 시도해 주세요." };
  refresh();
  return { error: null };
}

// [공유]를 누를 때마다 남기는 기록 (지표 2, D-16). 실패해도 공유 자체는 막지 않는다.
export async function recordShare(collectionId: number) {
  const { supabase, userId } = await requireUser();
  const { error } = await supabase
    .from("share_events")
    .insert({ user_id: userId, collection_id: collectionId });
  if (error) console.error("공유 기록 실패:", error.message);
}

// 작품 페이지의 [만들고 담기] (S11): 비공개 컬렉션을 새로 만들고 그 작품을 바로 담는다
export async function createCollectionWithWork(title: string, workId: number) {
  const clean = title.trim();
  const problem = checkCollectionText(clean, "");
  if (problem) return { error: problem };

  const { supabase, userId } = await requireUser();
  const newId = await insertCollection(supabase, userId, clean, "");
  if (newId === null) return { error: "만들지 못했어요. 잠시 후 다시 시도해 주세요." };

  const { error } = await supabase
    .from("collection_works")
    .insert({ collection_id: newId, work_id: workId });
  if (error) return { error: "컬렉션은 만들었지만 담지 못했어요. 다시 시도해 주세요." };
  refresh();
  return { error: null };
}

// [키워드 저장] (S12): 고른 키워드로 바꿔 저장한다. 3개를 넘으면 저장하지 않는다.
export async function saveCollectionKeywords(collectionId: number, keywordIds: number[]) {
  const ids = [...new Set(keywordIds)];
  if (!ids.every((id) => Number.isInteger(id) && id > 0)) return { error: "잘못된 요청이에요." };
  if (ids.length > KEYWORD_MAX) return { error: KEYWORD_LIMIT_MESSAGE };

  const { supabase, userId } = await requireUser();
  const { data: owned } = await supabase
    .from("collections")
    .select("id, collection_keywords(keyword_id)")
    .eq("id", collectionId)
    .eq("owner_id", userId)
    .maybeSingle()
    .overrideTypes<{ id: number; collection_keywords: { keyword_id: number }[] }, { merge: false }>();
  if (!owned) return { error: "저장하지 못했어요. 다시 시도해 주세요." };

  // 이번에 고르지 않은 키워드는 먼저 빼고, 새로 고른 키워드만 넣는다 (3개 제한에 걸리지 않게)
  const current = owned.collection_keywords.map((k) => k.keyword_id);
  const toRemove = current.filter((id) => !ids.includes(id));
  const toAdd = ids.filter((id) => !current.includes(id));

  if (toRemove.length) {
    const { error } = await supabase
      .from("collection_keywords")
      .delete()
      .eq("collection_id", collectionId)
      .in("keyword_id", toRemove);
    if (error) return { error: "저장하지 못했어요. 다시 시도해 주세요." };
  }
  if (toAdd.length) {
    const { error } = await supabase
      .from("collection_keywords")
      .insert(toAdd.map((keyword_id) => ({ collection_id: collectionId, keyword_id })));
    // 23514: DB의 3개 제한에 걸림 (예: 다른 창에서 먼저 저장함)
    if (error) {
      return {
        error: error.code === "23514" ? KEYWORD_LIMIT_MESSAGE : "저장하지 못했어요. 다시 시도해 주세요.",
      };
    }
  }
  refresh();
  return { error: null };
}
