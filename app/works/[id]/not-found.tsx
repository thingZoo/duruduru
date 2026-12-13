import Link from "next/link";

// 없는 작품 번호로 들어왔을 때 (S5)
export default function WorkNotFound() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 p-6">
      <h1 className="text-xl font-semibold">없는 작품이에요</h1>
      <p className="mt-2 text-sm text-white/60">주소가 맞는지 확인해 주세요.</p>
      <Link href="/" className="mt-6 inline-block text-sm text-point">← 작품 목록으로</Link>
    </main>
  );
}
