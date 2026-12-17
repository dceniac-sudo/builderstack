import { ArrowDown } from 'lucide-react';
import type { VsComparisonView } from '@/data/oss-vs';
import type { Language } from '@/lib/i18n-path';
import { evaluateVsCalculator } from '@/lib/vs-calculator';

const link = 'font-medium text-[var(--ink)] underline decoration-zinc-300 underline-offset-[3px] hover:decoration-current';

export function ComparisonPrices({ data, lang, choose }: {
  data: VsComparisonView;
  lang: Language;
  choose: (id: string) => void;
}) {
  const zh = lang === 'zh';
  const cal = data.slug === 'cal-vs-calendly';
  const examples = cal ? ['single', 'solo', 'team5', 'sso20'] : ['browser10', 'json10'];
  const title = cal
    ? zh ? '选年付方案，一共要花多少？' : 'What does a year of scheduling cost?'
    : zh ? 'Firecrawl 每月抓取 1 万页多少钱？' : 'Firecrawl pricing for 10,000 pages a month';

  return (
    <section aria-labelledby="price-examples" className="min-w-0">
      <h2 id="price-examples" className="text-[20px] font-semibold leading-tight tracking-tight">{title}</h2>
      <p className="mt-1.5 text-sm text-[var(--sub)]">
        {cal
          ? zh ? '按年付费的总价。选择一行，在计算器里修改人数和功能。'
            : 'Annual totals in USD. Select a scenario to change the number of hosts or features.'
          : zh ? '按年付月均价计算，含当月加购。选择一行查看计算过程。'
            : 'Monthly estimates at annual rates, including top-ups. Select a row to see the math.'}
      </p>
      <table className="mt-4 w-full table-fixed border-collapse text-right text-sm tabular-nums" aria-labelledby="price-examples">
        <thead className="bg-[var(--wash)] text-xs text-[var(--sub)] sm:text-[13px]">
          <tr>
            <th scope="col" className="w-[40%] rounded-l-lg px-2 py-3 text-left font-medium sm:px-4">
              {cal ? (zh ? '预约需求' : 'Booking needs') : (zh ? '输出' : 'Output')}
            </th>
            <th scope="col" className="px-1 font-medium sm:px-4">{data.left.name}</th>
            <th scope="col" className="rounded-r-lg pr-2 font-medium sm:px-4">{data.right.name}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--line)]">
          {data.calc.presets.filter(p => examples.includes(p.id)).map(p => {
            const { bars } = evaluateVsCalculator(data.slug, p.sliderValue, p.toggles, lang);
            return (
              <tr key={p.id} className="hover:bg-[var(--wash)]">
                <th scope="row" className="px-2 text-left text-[13px] font-medium sm:px-4 sm:text-sm">
                  <a href="#tco-section" onClick={() => choose(p.id)}
                    className={link + ' inline-flex min-h-12 items-center gap-1.5 py-2'}>
                    {p.label}<ArrowDown size={13} aria-hidden="true" className="hidden shrink-0 sm:inline" />
                  </a>
                </th>
                {bars.slice(0, 2).map(bar => (
                  <td key={bar.id} className="px-1 py-2.5 last:pr-2 sm:px-4 sm:last:pr-4">
                    <span className="font-semibold">{cal ? bar.yearlyLabel : bar.costLabel.replace(/\/(mo|月)$/, '')}</span>
                    {bar.creditLabel && <span className="block text-[11px] leading-4 text-[var(--sub)] sm:text-xs">{bar.creditLabel}</span>}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="border-t border-[var(--line)] px-2 pt-3 text-[13px] leading-relaxed text-[var(--sub)] sm:px-4">
        {cal ? (
          <>
            {zh ? '轮流分配预约按两家的 Teams 计价。单点登录对比 Cal.com Organizations 和 ' :
              'Round robin uses Teams on both services. For SSO we compare Cal.com Organizations with '}
            <a className={link} href="https://calendly.com/help/how-to-sign-in-using-single-sign-on-sso">
              {zh ? 'Calendly 年付 Teams 的 SSO 加购方案' : 'annual Calendly Teams plus the SAML add-on'}
            </a>{zh ? '。' : '.'}
          </>
        ) : (
          <>
            {zh ? '每页一次成功请求。Markdown 按浏览器渲染估算。' : 'One successful call per page. Markdown assumes browser rendering. '}
            <a className={link} href="https://www.firecrawl.dev/blog/mastering-firecrawl-scrape-endpoint">Firecrawl Scrape</a>
            {zh ? ' 开启 JSON 后每页 5 积分。' : ' uses 5 credits with JSON. '}
            <a className={link} href="https://crawl4ai.com/docs/credits">Crawl4AI Extract</a>
            {zh ? ' 每次 3 积分，含 5,000 个模型词元。' : ' costs 3 credits including 5,000 model tokens.'}
          </>
        )}
      </div>
    </section>
  );
}

export function CrawlOutput({ zh, toggles, choose }: {
  zh: boolean;
  toggles: Record<string, boolean>;
  choose: (selection: Record<string, boolean>) => void;
}) {
  const value = toggles.jsonExtract ? 'json' : toggles.plain ? 'plain' : toggles.hard ? 'hard' : 'browser';
  return (
    <label className="block text-sm font-medium">
      {zh ? '页面类型与输出格式' : 'Page type and output'}
      <select className="mt-1.5 block h-11 w-full rounded-lg border border-[var(--control-border)] bg-white px-2 text-sm"
        value={value} onChange={e => {
          const next = e.currentTarget.value;
          choose({ jsonExtract: next === 'json', plain: next === 'plain', hard: next === 'hard' });
        }}>
        <option value="plain">{zh ? '静态 HTML → Markdown' : 'Static HTML to Markdown'}</option>
        <option value="browser">{zh ? '浏览器渲染 → Markdown' : 'Browser to Markdown'}</option>
        <option value="hard">{zh ? '高难度页面 → Markdown' : 'Hard pages to Markdown'}</option>
        <option value="json">{zh ? '结构化 JSON 提取' : 'Structured JSON extraction'}</option>
      </select>
      <span className="mt-1.5 block text-xs font-normal leading-relaxed text-[var(--sub)]">
        {value === 'json'
          ? zh ? 'Crawl4AI 每次含 5,000 个模型词元。超出部分另计。' : 'Assumes up to 5,000 model tokens per Crawl4AI call. Additional tokens cost extra.'
          : zh ? 'Firecrawl 普通抓取每页 1 积分。Crawl4AI 按实际页面处理难度计费。' : 'Firecrawl charges one credit per standard scrape. Crawl4AI bills by rendering effort.'}
      </span>
    </label>
  );
}
