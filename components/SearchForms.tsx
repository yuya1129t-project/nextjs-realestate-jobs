// 絞り込みフォーム。GET で送信し、検索結果ページ（SSR）がクエリを読んで絞り込む。
// 送信ボタンで検索する（JavaScript が無くても動く）。
import {
  AREAS,
  DEALS,
  EMPLOYMENT_TYPES,
  JOB_CATEGORIES,
  JOB_SORTS,
  JOB_TAGS,
  LAYOUTS,
  PAY_OPTIONS,
  PROPERTY_FEATURES,
  PROPERTY_SORTS,
  WALK_OPTIONS,
} from "@/lib/options";
import type { JobCriteria, PropertyCriteria } from "@/lib/search";

function CheckGroup({ legend, name, options, checked }: { legend: string; name: string; options: readonly string[]; checked: string[] }) {
  return (
    <fieldset className="field">
      <legend>{legend}</legend>
      <div className="checks">
        {options.map((o) => (
          <label key={o} className="check">
            <input type="checkbox" name={name} value={o} defaultChecked={checked.includes(o)} />
            <span>{o}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const EMPTY_PROPERTY: PropertyCriteria = { q: "", areas: [], layouts: [], features: [], sort: "new" };

export function PropertySearchForm({ c = EMPTY_PROPERTY }: { c?: PropertyCriteria }) {
  return (
    <form action="/properties/search" method="get" className="search-form" role="search" aria-label="物件の絞り込み">
      <div className="field">
        <label htmlFor="pq">キーワード</label>
        <input id="pq" name="q" type="search" defaultValue={c.q} placeholder="例：ペット可 2LDK" />
      </div>
      <fieldset className="field">
        <legend>種別</legend>
        <div className="checks">
          <label className="check">
            <input type="radio" name="deal" value="" defaultChecked={!c.deal} />
            <span>すべて</span>
          </label>
          {DEALS.map((d) => (
            <label key={d.value} className="check">
              <input type="radio" name="deal" value={d.value} defaultChecked={c.deal === d.value} />
              <span>{d.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <CheckGroup legend="エリア" name="area" options={AREAS} checked={c.areas} />
      <CheckGroup legend="間取り" name="layout" options={LAYOUTS} checked={c.layouts} />
      <fieldset className="field">
        <legend>賃料・価格（万円）</legend>
        <p className="field-hint">賃貸は月額、売買は物件価格で比べます</p>
        <div className="range">
          <input name="min" type="number" inputMode="decimal" min={0} step="any" aria-label="下限（万円）" placeholder="下限" defaultValue={c.priceMin ?? ""} />
          <span>〜</span>
          <input name="max" type="number" inputMode="decimal" min={0} step="any" aria-label="上限（万円）" placeholder="上限" defaultValue={c.priceMax ?? ""} />
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor="pwalk">駅徒歩</label>
        <select id="pwalk" name="walk" defaultValue={c.walkMax ?? ""}>
          <option value="">指定なし</option>
          {WALK_OPTIONS.map((w) => (
            <option key={w} value={w}>
              {w}分以内
            </option>
          ))}
        </select>
      </div>
      <CheckGroup legend="こだわり条件" name="feature" options={PROPERTY_FEATURES} checked={c.features} />
      <div className="field">
        <label htmlFor="psort">並び順</label>
        <select id="psort" name="sort" defaultValue={c.sort}>
          {PROPERTY_SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className="button primary block">
        この条件で探す
      </button>
    </form>
  );
}

const EMPTY_JOB: JobCriteria = { q: "", categories: [], employmentTypes: [], areas: [], tags: [], sort: "new" };

export function JobSearchForm({ c = EMPTY_JOB }: { c?: JobCriteria }) {
  return (
    <form action="/jobs/search" method="get" className="search-form" role="search" aria-label="求人の絞り込み">
      <div className="field">
        <label htmlFor="jq">キーワード</label>
        <input id="jq" name="q" type="search" defaultValue={c.q} placeholder="例：事務 土日休み" />
      </div>
      <CheckGroup legend="職種" name="category" options={JOB_CATEGORIES} checked={c.categories} />
      <CheckGroup legend="雇用形態" name="type" options={EMPLOYMENT_TYPES} checked={c.employmentTypes} />
      <CheckGroup legend="勤務地" name="area" options={AREAS} checked={c.areas} />
      <div className="field">
        <label htmlFor="jpay">給与</label>
        <select id="jpay" name="pay" defaultValue={c.pay ?? ""}>
          <option value="">指定なし</option>
          {PAY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      <CheckGroup legend="こだわり条件" name="tag" options={JOB_TAGS} checked={c.tags} />
      <div className="field">
        <label htmlFor="jsort">並び順</label>
        <select id="jsort" name="sort" defaultValue={c.sort}>
          {JOB_SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className="button primary block">
        この条件で探す
      </button>
    </form>
  );
}
