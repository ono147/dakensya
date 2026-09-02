type Props = {
  value: string;
  onChange: (value: string) => void;
};

export function NotesPanel({ value, onChange }: Props) {
  return (
    <section className="panel">
      <header>
        <h3>議論メモ</h3>
        <span className="muted">チームの気づきを自由に</span>
      </header>
      <textarea
        className="notes"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={`この画像の中で、PC本番作業として何が危ういですか？\n\n・画面ロック、覗き見、帳票、USB\n・飲み物、配線、電源、通路\n・離席中の本番画面や誤操作\n・放置すると何が起きそうか\n\n4ラウンドKYTの進め方\n1. どんな危険が潜んでいるか\n2. これが危険のポイントだ\n3. あなたならどうする\n4. 私たちはこうする`}
      />
    </section>
  );
}
