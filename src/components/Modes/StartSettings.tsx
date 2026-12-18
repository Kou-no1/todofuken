import { useState } from "react";
import { LEVEL_KEY, levels, startLevel, START_KEY, startOptions, startSetting } from "../../utils/startScreen";
import { writeStoredValue } from "../../utils/storage";

export function StartSettings({teacher = true}: {teacher?: boolean}) {
  const [screen, setScreen] = useState(startSetting);
  const [level,setLevel] = useState(startLevel);
  const [error, setError] = useState(false);
  return <section className="start-settings">
    <h3>はじめに開く画面</h3>
    {startOptions.map(({value: option, label}) => <button key={option} aria-pressed={screen === option} onClick={() => {
      const ok = writeStoredValue(START_KEY, option);
      if (ok) setScreen(option);
      setError(!ok);
    }}>{label}</button>)}
    {screen==="puzzle" && <div role="group" aria-label="はじめの難しさ">
      <h3>はじめの難しさ</h3>
      <p>「一人前」「名人」を選ぶと、次からは最初の画面をとばして全国パズルが始まります。</p>
      {levels.map(({mode,label})=><button key={mode} aria-pressed={level===mode} onClick={()=>{
        const ok = writeStoredValue(LEVEL_KEY,mode);
        if(ok) setLevel(mode);
        setError(!ok);
      }}>{label}</button>)}
    </div>}
    {error && <p role="alert">この端末には設定を保存できませんでした。</p>}
    {teacher && <><p>バージョン 3.0.0</p>
    <p>新しい版で書き出したバックアップに旧版（6A統合前のmain）が知らない記録が含まれると、旧版での復元は拒否されます。</p></>}
  </section>;
}
