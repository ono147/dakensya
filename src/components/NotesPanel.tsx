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
        placeholder={`この画像の中で、何が怪しいですか？\n\n・見たもの、気になったもの\n・誰が、どこで、何をしているか\n・放置すると何が起きそうか\n\n4ラウンドKYTの進め方\n1. どんな危険が潜んでいるか\n2. これが危険のポイントだ\n3. あなたならどうする\n4. 私たちはこうする`}
      />
    </section>
  );
}
