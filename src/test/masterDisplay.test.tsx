import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ModeSelect } from "../components/Modes/ModeSelect";
import { LearningDashboard } from "../components/Modes/LearningDashboard";
import { saveBestTimeIfImproved } from "../hooks/useBestTime";

const noop = () => {};
function home() {
  return renderToStaticMarkup(<ModeSelect
    onNationalLearn={noop} onNationalTimeAttack={noop} onNationalColorTimeAttack={noop}
    onRegionLearn={noop} onRegionTimeAttack={noop} onCapitalQuiz={noop} onDaily={noop}
    onReview={noop} onHandwriting={noop} onAtlas={noop} onAdultGuide={noop} onStartScreen={noop}
  />);
}
const dashboard = () => renderToStaticMarkup(<LearningDashboard onHome={noop} onNavigate={noop}/>);

beforeEach(() => {
  const values = new Map<string,string>();
  vi.stubGlobal("localStorage", {
    getItem: (key:string) => values.get(key) ?? null,
    setItem: (key:string, value:string) => values.set(key,value)
  });
  saveBestTimeIfImproved("prefecture-national", undefined, 120, 0);
});
afterEach(() => { vi.unstubAllGlobals(); });

it("keeps the hard card and master row separate on both screens", () => {
  saveBestTimeIfImproved("prefecture-national-master", undefined, 45, 0);
  const html = home();
  const card = html.split('class="national-hard-slot">')[1].split("</button>")[0];
  expect(card).toContain("ベスト 2:00");
  expect(card).not.toContain("0:45");
  expect(html).toContain('<p class="master-best">名人 ベスト 0:45</p>');
  const journal = dashboard();
  expect(journal).toContain("ハードモード</span><strong>2:00</strong>");
  expect(journal).toContain("名人</span><strong>0:45</strong>");
});

it("does not show or inherit a master time from an old hard record", () => {
  expect(home()).not.toContain('class="master-best"');
  expect(dashboard()).not.toContain("<span>名人</span>");
  expect(localStorage.getItem("pref-puzzle:best:prefecture-national-master")).toBeNull();
});
