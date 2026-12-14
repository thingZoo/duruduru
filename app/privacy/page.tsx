import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "개인정보 처리방침 · 두루두루",
};

// 개인정보 처리방침. 실제로 모으는 정보(카카오 로그인, DB 표)와 맞춰 적는다.
// 모으는 정보나 맡기는 회사가 바뀌면 이 페이지도 함께 고친다.
export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 space-y-6 p-6 text-sm leading-relaxed text-white/85">
      <header>
        <h1 className="text-xl font-semibold text-white">개인정보 처리방침</h1>
        <p className="mt-1 text-white/60">시행일: 2026년 12월 14일</p>
      </header>

      <p>
        두루두루(이하 &ldquo;서비스&rdquo;)는 이용자의 개인정보를 소중히 다루며, 「개인정보 보호법」에
        따라 아래와 같이 개인정보를 처리합니다.
      </p>

      <Section title="1. 처리하는 개인정보와 목적">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-white/20">
              <th className="py-2 pr-2 font-medium">항목</th>
              <th className="py-2 font-medium">목적</th>
            </tr>
          </thead>
          <tbody className="align-top">
            <Row
              item="카카오 회원번호, 카카오 닉네임, 카카오 프로필 사진 주소 (카카오 로그인 때 카카오에서 받음)"
              purpose="회원 확인과 로그인 유지"
            />
            <Row item="서비스 닉네임 (직접 정함)" purpose="한 줄 평·컬렉션의 작성자 표시" />
            <Row
              item="작품별 상태 기록(보고싶어요·보는 중·완독·하차 회차), 한 줄 평, 컬렉션"
              purpose="이용자가 남긴 기록을 저장하고 보여 주기"
            />
            <Row
              item="공유 버튼을 누른 기록(누가·언제·어떤 컬렉션)"
              purpose="서비스 이용 통계(공유한 사람 수 세기)"
            />
            <Row
              item="접속 기록(IP 주소, 브라우저 정보, 접속 시각) — 서비스를 쓰는 동안 자동으로 생김"
              purpose="오류 확인과 보안"
            />
          </tbody>
        </table>
        <p className="mt-2">
          이메일, 전화번호, 실명은 받지 않습니다. 카카오 닉네임과 프로필 사진은 다른 사람에게 보여 주지
          않습니다.
        </p>
      </Section>

      <Section title="2. 보관 기간과 파기">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            회원 정보와 기록은 <b>탈퇴할 때까지</b> 보관하고, 탈퇴하면 지체 없이 지웁니다. 계정을 지우면
            상태 기록·한 줄 평·컬렉션·공유 버튼 기록이 함께 지워집니다.
          </li>
          <li>접속 기록은 아래 위탁 회사의 보관 기준에 따라 일정 기간 뒤 자동으로 지워집니다.</li>
          <li>지운 정보는 되살릴 수 없는 방법으로 파기합니다.</li>
        </ul>
      </Section>

      <Section title="3. 다른 곳에 주는 개인정보">
        <p>이용자의 개인정보를 다른 회사나 사람에게 주지 않습니다. 법에 따라 요구받는 경우는 예외입니다.</p>
      </Section>

      <Section title="4. 처리를 맡기는 회사와 국외 이전">
        <p className="mb-2">
          서비스를 운영하기 위해 아래 회사에 개인정보 처리를 맡깁니다. 이 회사들은 해외에 있어, 서비스를
          이용할 때 개인정보가 인터넷을 통해 해외로 전송·보관됩니다.
        </p>
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-white/20">
              <th className="py-2 pr-2 font-medium">회사 (국가)</th>
              <th className="py-2 pr-2 font-medium">맡기는 일</th>
              <th className="py-2 font-medium">항목</th>
            </tr>
          </thead>
          <tbody className="align-top">
            <tr className="border-b border-white/10">
              <td className="py-2 pr-2">Supabase Inc. (저장 위치: 일본 도쿄)</td>
              <td className="py-2 pr-2">데이터베이스 보관, 로그인 처리</td>
              <td className="py-2">1번의 모든 항목</td>
            </tr>
            <tr className="border-b border-white/10">
              <td className="py-2 pr-2">Vercel Inc. (미국)</td>
              <td className="py-2 pr-2">웹사이트 운영(호스팅)</td>
              <td className="py-2">접속 기록, 화면을 보여 주는 데 필요한 정보</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-2">보관 기간은 2번과 같습니다. 국외 이전을 원하지 않으면 탈퇴를 요청하실 수 있습니다.</p>
      </Section>

      <Section title="5. 쿠키">
        <ul className="list-disc space-y-1 pl-5">
          <li>로그인 상태를 유지하기 위해 쿠키를 씁니다.</li>
          <li>카카오 로그인 중 안전 확인을 위해 10분짜리 쿠키를 잠깐 씁니다.</li>
          <li>광고나 방문 추적을 위한 쿠키는 쓰지 않습니다.</li>
          <li>브라우저 설정에서 쿠키를 막을 수 있지만, 그러면 로그인할 수 없습니다.</li>
        </ul>
      </Section>

      <Section title="6. 이용자의 권리">
        <p>
          언제든지 내 개인정보를 보거나, 고치거나, 지우거나, 처리를 멈춰 달라고 요청할 수 있습니다. 상태
          기록·한 줄 평·컬렉션은 서비스 안에서 직접 고칠 수 있고, 그 밖의 요청과 탈퇴는 아래 이메일로
          보내 주시면 지체 없이 처리합니다.
        </p>
      </Section>

      <Section title="7. 안전하게 지키기 위한 조치">
        <ul className="list-disc space-y-1 pl-5">
          <li>모든 통신은 암호화(HTTPS)합니다.</li>
          <li>데이터베이스 권한 규칙으로 본인 기록은 본인만 고칠 수 있게 막습니다.</li>
          <li>비공개 기록은 본인만 볼 수 있습니다.</li>
          <li>서비스 비밀 키는 코드와 분리해 보관합니다.</li>
        </ul>
      </Section>

      <Section title="8. 만 14세 미만">
        <p>
          만 14세 미만도 가입할 수 있습니다. 만 14세 미만 이용자는 법정대리인(부모님 등)의 동의를 받은 뒤
          가입해 주세요. 법정대리인은 아동의 개인정보를 보거나, 고치거나, 지우거나, 처리를 멈춰 달라고
          아래 이메일로 요청할 수 있습니다.
        </p>
      </Section>

      <Section title="9. 개인정보 보호책임자">
        <p>
          두루두루 운영자
          <br />
          이메일: <a className="text-point underline" href="mailto:rimmix@naver.com">rimmix@naver.com</a>
        </p>
      </Section>

      <Section title="10. 권리 침해 상담">
        <ul className="list-disc space-y-1 pl-5">
          <li>개인정보침해신고센터: privacy.kisa.or.kr / 국번 없이 118</li>
          <li>개인정보분쟁조정위원회: www.kopico.go.kr / 1833-6972</li>
          <li>대검찰청: www.spo.go.kr / 국번 없이 1301</li>
          <li>경찰청: ecrm.police.go.kr / 국번 없이 182</li>
        </ul>
      </Section>

      <Section title="11. 처리방침 변경">
        <p>이 처리방침이 바뀌면 시행 7일 전에 서비스 안에서 알립니다.</p>
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 font-semibold text-white">{title}</h2>
      {children}
    </section>
  );
}

function Row({ item, purpose }: { item: string; purpose: string }) {
  return (
    <tr className="border-b border-white/10">
      <td className="py-2 pr-2">{item}</td>
      <td className="py-2">{purpose}</td>
    </tr>
  );
}
