import { useState } from "react";
import { START_KEY, startOptions, startSetting } from "../../utils/startScreen";
import { writeStoredValue } from "../../utils/storage";

export function StartSettings({teacher = true}: {teacher?: boolean}) {
  const [screen, setScreen] = useState(startSetting);
  const [error, setError] = useState(false);
  return <section className="start-settings">
    <h3>はじめに開く画面</h3>
    {startOptions.map(({value: option, label}) => <button key={option} aria-pressed={screen === option} onClick={() => {
      const ok = writeStoredValue(START_KEY, option);
      if (ok) setScreen(option);
      setError(!ok);
    }}>{label}</button>)}
    {error && <p role="alert">この端末には設定を保存できませんでした。</p>}
    {teacher && <><p>バージョン 3.0.0</p>
    <p>新しい版で書き出したバックアップに旧版（6A統合前のmain）が知らない記録が含まれると、旧版での復元は拒否されます。</p></>}
  </section>;
}
