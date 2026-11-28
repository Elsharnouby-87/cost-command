"""Run browser checks locally or against the GitHub Pages deployment."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from os import environ
from pathlib import Path
import re
from threading import Thread
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MODULES = ['home', 'm2', 'm3']
TOPICS = [
    'foundation','dna','drivers','lab','high-low','regression','profit',
    'labor','equipment','bid-leveling','resources','productivity','overhead','support',
    'accuracy','cost-builder','identify','matrix','quantify','reserves','maturity','scenario','riskcase',
]
WIDTHS = [320,375,390,430,768,1024,1440,1920]
CAPTURES = {
    'dna': [('Refinery_Explorer', '[data-classification]')],
    'high-low': [('High_Low', '.instrument')],
    'regression': [('Regression', '.instrument')],
    'equipment': [('Excavation_Time', '[data-excavation]')],
    'bid-leveling': [('Bid_Leveling', '.instrument')],
    'overhead': [('Overhead_Allocation', '[data-allocation]')],
    'cost-builder': [('Cost_Builder', '.instrument')],
    'matrix': [('Risk_Matrix', '.instrument')],
    'quantify': [('Confidence_Curve', '[data-confidence]')],
    'scenario': [('Tornado_Diagram', '.instrument')],
    'riskcase': [('Risk_Register', '.instrument:nth-of-type(1)'),
                 ('Risk_Decision_Room', '[data-decision-room]')],
}


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def open_route(page, url, route):
    page.goto(f'{url}#{route}', wait_until='load')
    page.locator('main h1').wait_for()
    if route in MODULES:
        page.locator('.hero-scene img').evaluate('image => image.decode()')
    if route=='cost-builder':
        page.locator('.builder-viewport img').evaluate('image => image.decode()')
    if route in TOPICS:
        assert page.locator(f'[data-topic="{route}"]').count()==1, route


def verify_layout(page, route, width):
    checks = page.evaluate("""() => ({
      viewport: innerWidth, document: document.documentElement.scrollWidth,
      ids: Array.from(document.querySelectorAll('[id]'), el=>el.id),
      brokenImages:[...document.images].filter(img=>!img.complete || !img.naturalWidth).map(img=>img.src),
      main: document.querySelectorAll('main h1').length,
      views: document.querySelectorAll('article[data-topic]').length,
      outside: [...document.querySelectorAll('h1, .concepts h3, .callout, .brand')]
        .map(el=>[el.textContent,el.getBoundingClientRect()])
        .filter(([,rect])=>rect.width && (rect.right>innerWidth+1 || rect.left< -1))
        .map(([text])=>text),
      equations: [...document.querySelectorAll('.lesson .equation')]
        .filter(el=>el.scrollWidth>el.clientWidth+1)
        .map(el=>el.getAttribute('aria-label')),
      plotLabelCollisions: [...document.querySelectorAll('.plot')]
        .filter(plot=>plot.getBoundingClientRect().width)
        .filter(plot=>{
          const label=plot.querySelector('.y-axis-title')?.getBoundingClientRect();
          const ticks=[...plot.querySelectorAll('.y-axis-tick')];
          return !label || !ticks.length || ticks.some(tick=>tick.getBoundingClientRect().top<=label.bottom);
        })
        .map(plot=>plot.getAttribute('aria-label')),
      plotsWithClippedNumbers: [...document.querySelectorAll('.plot')]
        .filter(plot=>plot.getBoundingClientRect().width)
        .filter(plot=>{
          const frame=plot.getBoundingClientRect();
          return [...plot.querySelectorAll('.x-axis-tick, .y-axis-tick')].some(tick=>{
            if (!tick.textContent.trim()) return false;
            const label=tick.getBoundingClientRect();
            return label.left<frame.left-1 || label.right>frame.right+1;
          });
        })
        .map(plot=>plot.getAttribute('aria-label'))
    })""")
    assert abs(checks['document']-checks['viewport'])<=1, (route,width,checks)
    assert len(checks['ids'])==len(set(checks['ids'])), (route,checks['ids'])
    assert not checks['brokenImages'], (route,checks['brokenImages'])
    assert checks['main']==1 and checks['views']==(route in TOPICS), (route,checks['views'])
    assert not checks['outside'], (route,width,checks['outside'])
    assert not checks['equations'], (route,width,checks['equations'])
    assert not checks['plotLabelCollisions'], (route,width,checks['plotLabelCollisions'])
    assert not checks['plotsWithClippedNumbers'], (route,width,checks['plotsWithClippedNumbers'])


def exercise_ui(page,url):
    open_route(page,url,'home')
    page.locator('#modules a[href="#m2"]').click()
    expect(page.locator('h1')).to_contain_text('Build the')
    expect(page.locator('.module-map h3').nth(0)).to_have_text('Direct cost estimating')
    expect(page.locator('.module-map h3').nth(1)).to_have_text('Indirect cost estimating')
    page.locator('a.primary').click()
    expect(page.locator('h1')).to_have_text('Labor cost estimation')
    page.locator('.pagination a').last.click()
    expect(page.locator('h1')).to_have_text('Equipment cost estimation')
    page.go_back()
    expect(page.locator('h1')).to_have_text('Labor cost estimation')
    page.go_forward()
    expect(page.locator('h1')).to_have_text('Equipment cost estimation')
    page.get_by_role('button',name='Search course').click()
    for term,route in [('Decision Tree','quantify'),('Scissor Lift','bid-leveling'),('Executive Owner','matrix')]:
        page.locator('#search-field').fill(term)
        expect(page.locator(f'#search-results a[href="#{route}"]')).to_be_visible()
    page.locator('#search-field').fill('tornado')
    page.locator('#search-results a[href="#scenario"]').click()
    expect(page.locator('h1')).to_have_text('Sensitivity & scenarios')
    page.get_by_role('button',name='Glossary').click()
    page.locator('#search-field').fill('allocation base')
    assert 'Allocation base' in page.locator('#search-results').inner_text()
    page.keyboard.press('Escape')
    expect(page.locator('dialog')).not_to_be_visible()
    page.get_by_role('button',name='Formulas').click()
    page.locator('#search-field').fill('weighted effort')
    expect(page.locator('#search-results a').filter(has_text='PERT weighted effort')).to_be_visible()
    assert page.locator('#search-results math').count()>=1
    expect(page.locator('#search-results .equation').first).to_have_attribute('tabindex','0')
    page.keyboard.press('Escape')
    expect(page.get_by_role('button',name='Formulas')).to_be_focused()

    open_route(page,url,'high-low')
    page.locator('[name="course-month"]').select_option('September')
    expect(page.locator('.month-values')).to_have_text('September · 1,500 labor hours · $45,000 actual overhead')
    expect(page.locator('.plot:visible .month-spotlight')).to_have_attribute('data-point-month','September')
    open_route(page,url,'regression')
    expect(page.locator('[name="course-month"]')).to_have_value('September')
    expect(page.locator('.plot:visible .month-spotlight')).to_have_attribute('data-point-month','September')
    headings=page.locator('article h2').all_text_contents()
    assert headings.index('How to read the graph') < headings.index('Course regression line')
    assert headings.index('Course regression line') < headings.index('Try it at 3,000 labor hours')
    assert page.locator('.formula-block > p + .equation').count()==1
    expect(page.locator('.calculation-total')).to_contain_text('$65,662')
    expect(page.locator('.worked-example')).to_contain_text('$4,338')
    expect(page.locator('.reg-forecast')).to_contain_text('$65,669.78')
    assert '$8.72' in page.locator('.reg-metrics').inner_text()
    fit_metrics=page.locator('.reg-fit-metrics')
    expect(fit_metrics).not_to_be_visible()
    page.get_by_text('Fit statistics and high–low results',exact=True).click()
    expect(fit_metrics).to_contain_text('0.643')
    expect(fit_metrics).to_contain_text('3.79')
    assert page.locator('.plot:visible .residual').count()==10
    page.locator('[name="residuals"]').uncheck()
    assert page.locator('.plot:visible .residual').count()==0
    page.locator('[name="forecast"]').fill('5000')
    assert 'within the observations' in page.locator('.reg-forecast').inner_text()
    page.get_by_text('Edit data or use CSV',exact=True).click()
    page.locator('[name="csv"]').set_input_files({'name':'observations.csv','mimeType':'text/csv','buffer':b'activity,cost\n1,100\n2,200\n3,300'})
    page.get_by_text('3 observations imported.').wait_for()
    expect(page.locator('.month-picker')).to_be_hidden()
    assert '$100.00' in page.locator('.reg-metrics').inner_text()
    with page.expect_download() as download:
        page.locator('[data-reg="export"]').click()
    assert Path(download.value.path()).read_text().splitlines()==['activity,cost','1,100','2,200','3,300']
    page.locator('[data-reg="add"]').click()
    assert page.locator('.editable-wrap tbody tr').count()==4
    page.get_by_role('button',name='Remove observation 4').click()
    page.locator('[data-reg="reset"]').click()
    assert page.locator('.editable-wrap tbody tr').count()==10
    page.locator('[name="csv"]').set_input_files({
        'name':'large.csv','mimeType':'text/csv',
        'buffer':b'activity,cost\n1000000000000,1000000000\n2000000000000,2500000000\n3000000000000,4000000000',
    })
    page.get_by_text('3 observations imported.').wait_for()
    forecast=page.locator('[name="forecast"]')
    expect(forecast).to_have_attribute('max','3000000000000')
    forecast.fill('2000000000000')
    expect(page.locator('.reg-forecast')).to_contain_text('$2,500,000,000.00')
    page.set_viewport_size({'width':320,'height':844})
    verify_layout(page,'regression',320)
    page.set_viewport_size({'width':1440,'height':1000})
    page.locator('[data-reg="reset"]').click()
    # An import that finishes after reset must not replace the restored data.
    page.evaluate("""() => {
      const csvText = File.prototype.text;
      File.prototype.text = function () {
        File.prototype.text = csvText;
        return new Promise(resolve => {
          window.finishImport = async () => resolve(await csvText.call(this));
        });
      };
    }""")
    page.locator('[name="csv"]').set_input_files({
        'name':'late.csv','mimeType':'text/csv','buffer':b'1,100\n2,200',
    })
    page.wait_for_function('typeof window.finishImport === "function"')
    page.locator('[data-reg="reset"]').click()
    page.evaluate('window.finishImport()')
    assert page.locator('.editable-wrap tbody tr').count()==10
    expect(page.locator('.reg-message')).to_have_text('Course observations restored.')

    open_route(page,url,'matrix')
    assert page.locator('.risk-grid button').count()==25
    page.locator('[data-p="2"][data-i="5"]').click()
    assert 'High / Medium' in page.locator('.matrix-output').inner_text()
    page.locator('select[name="Probability"]').select_option('1')
    assert 'Low' in page.locator('.matrix-output').inner_text()

    for topic,expected in [
        ('labor','$21.48/h'),('equipment','$6,400.00'),('resources','$3,960.00'),
        ('overhead','$1,125,000.00'),('quantify','$20,000.00'),('reserves','$1,180,440.00'),
    ]:
        open_route(page,url,topic)
        assert expected in page.locator('.calc-output').inner_text(),topic
    open_route(page,url,'equipment')
    page.get_by_role('button',name='Non-productive time').click()
    expect(page.locator('.excavation-readout')).to_contain_text('10 min')
    page.get_by_role('button',name='Rental billing').click()
    expect(page.locator('.excavation-readout')).to_contain_text('7 days')
    expect(page.locator('.rounded-shift')).to_have_attribute('style','--worked-share:25%')
    page.locator('[name="production"]').fill('0')
    assert 'Check the input' in page.locator('.calc-status').inner_text()
    page.locator('[name="production"]').fill('60')
    assert '$6,400.00' in page.locator('.calc-output').inner_text()
    for field,value in [('qty','700'),('production','2.8'),('shift','2.5')]:
        page.locator(f'[name="{field}"]').fill(value)
    expect(page.locator('.calc-output')).to_contain_text('$55,600.00')
    open_route(page,url,'bid-leveling')
    expect(page.locator('.bid-readout')).to_contain_text('$42,000')
    page.get_by_role('button',name='Level the bids').click()
    expect(page.locator('.bid-readout')).to_contain_text('Lowest leveled bid · C')
    expect(page.locator('.bid-readout')).to_contain_text('$45,800')
    open_route(page,url,'overhead')
    page.get_by_role('button',name='Allocate to Project Alpha').click()
    expect(page.locator('.allocation-readout')).to_contain_text('$125,000')
    expect(page.locator('.allocation-readout')).to_contain_text('$1,125,000')

    exercise_builder(page,url)
    open_route(page,url,'scenario')
    page.locator('[name="sensitivity"]').select_option('low')
    assert page.locator('.high-side').count()==0
    open_route(page,url,'quantify')
    page.locator('[name="confidence"]').select_option('85')
    assert 'At P85' in page.locator('.confidence-description').inner_text()
    open_route(page,url,'riskcase')
    expect(page.locator('.lesson-section .calculation-total')).to_contain_text('$93,000')
    expect(page.locator('[data-risk-mode="expected"]')).to_have_count(4)
    expect(page.locator('.funding-outcome')).to_contain_text('$87,440')
    page.locator('[data-case="0"]').click()
    expect(page.locator('[data-risk-mode="excluded"]')).to_have_count(4)
    expect(page.locator('.funding-outcome')).to_contain_text('$210,440')
    page.locator('[data-case="2"]').click()
    assert 'R1, R2 and R3' in page.locator('.scenario-output').inner_text()
    expect(page.locator('.funding-outcome')).to_contain_text('$49,560')
    expect(page.locator('[data-risk-mode="actual"]')).to_have_count(3)
    expect(page.locator('[data-risk-id="R4"]')).to_contain_text('Outside this scenario')
    open_route(page,url,'abc')
    expect(page.locator('h1')).to_have_text('Cost drivers')

    open_route(page,url,'profit')
    for field,value in [('price','25'),('cost','15'),('qty','4')]:
        page.locator(f'[name="{field}"]').fill(value)
    assert '$40.00' in page.locator('.calc-output').inner_text()
    open_route(page,url,'lab')
    assert '$999.80' in page.locator('.calc-output').inner_text()
    page.locator('[name="activity"]').fill('0')
    assert 'Unavailable at zero hours' in page.locator('.calc-output').inner_text()
    open_route(page,url,'productivity')
    headings=page.locator('article h2').all_text_contents()
    assert headings.index('What each term means') < headings.index('Adjusted paid hours')
    expect(page.locator('.worked-example .calculation-total').first).to_contain_text('0.875 (87.5%)')
    expect(page.locator('.worked-example .calculation-total').last).to_contain_text('16 h')
    assert '81.25%' in page.locator('.shift-result').inner_text()
    page.locator('[name="worked"]').fill('7')
    assert '87.5%' in page.locator('.shift-result').inner_text()
    open_route(page,url,'dna')
    page.get_by_role('button',name='Generator and fuel').click()
    assert 'Semi-variable' in page.locator('.classification-result').inner_text()
    expect(page.locator('.classification-result')).to_contain_text('Direct if dedicated')
    assert page.locator('.refinery-arrow').all_text_contents()==['+','=']
    page.get_by_role('button',name='Head office').click()
    assert page.locator('.refinery-arrow').all_text_contents()==['←','→']
    expect(page.locator('.classification-result')).to_contain_text('Indirect')
    page.get_by_text('Compare classifications across all items',exact=True).click()
    expect(page.locator('[data-compare]')).to_contain_text('Semi-variable')
    page.set_viewport_size({'width':390,'height':844})
    open_route(page,url,'resources')
    examples=page.locator('.worked-example')
    expect(examples).to_have_count(4)
    bottom_up=examples.first.locator('.calculation-row')
    expect(bottom_up).to_have_count(5)
    for index,value in enumerate(('$2,160','$3,200','$650','74 h','$6,010')):
        expect(bottom_up.nth(index).locator('.calculation-result')).to_contain_text(value)
    for example,value in [(1,'$5,040'),(2,'$6,720'),(3,'$3,960')]:
        expect(examples.nth(example).locator('.calculation-total')).to_contain_text(value)
    assert bottom_up.first.locator('dt').bounding_box()['y'] < bottom_up.first.locator('dd').bounding_box()['y']
    open_route(page,url,'m2')
    groups=page.locator('#topic-select optgroup').evaluate_all("(groups) => groups.map(group => [group.label, group.querySelectorAll('option').length])")
    assert groups==[['Direct cost estimating',6],['Indirect cost estimating',3]],groups
    assert page.locator('header.site-header img').count()==1
    open_route(page,url,'m3')
    page.locator('#topic-select').select_option('riskcase')
    expect(page.locator('h1')).to_have_text('Integrated risk case study')
    assert page.evaluate('window.scrollY')==0
    page.emulate_media(reduced_motion='reduce')
    open_route(page,url,'m3')
    page.locator('.hero-scene.in-view').wait_for()
    assert page.locator('.callout').first.evaluate("el => parseFloat(getComputedStyle(el).animationDuration)<.02")
    assert page.locator('.hero-scene img').evaluate('el=>el.naturalWidth>0')


def exercise_builder(page,url):
    open_route(page,url,'cost-builder')
    viewport=page.locator('.builder-viewport')
    viewport.scroll_into_view_if_needed()
    expect(viewport).to_have_attribute('data-scene-status',re.compile('live|fallback'))
    expect(page.locator('.builder-subtotal')).to_contain_text('$61,387.20')
    for index,total in enumerate(('$6,400.00','$52,200.00','$54,810.00','$61,387.20')):
        button=page.locator(f'[data-stage="{index}"]')
        button.click()
        expect(button).to_have_attribute('aria-pressed','true')
        expect(page.locator('.builder-subtotal')).to_contain_text(total)
    page.get_by_text('View cumulative breakdown').click()
    expect(page.locator('.builder-output')).to_contain_text('$61,387.20')
    page.locator('[data-stage="1"]').press('ArrowRight')
    expect(page.locator('[data-stage="2"]')).to_be_focused()
    expect(page.locator('.builder-equation')).to_have_text('$52,200 × 5%')
    page.get_by_role('button',name='Play assembly').click()
    expect(page.locator('[data-stage="1"]')).to_have_attribute('aria-pressed','true',timeout=3500)
    page.get_by_role('button',name='Pause assembly').click()
    expect(page.get_by_role('button',name='Play assembly')).to_be_visible()
    rotate=page.get_by_role('button',name='Rotate view')
    if viewport.get_attribute('data-scene-status')=='live':
        assert viewport.locator('canvas').evaluate('canvas => canvas.width > 0 && canvas.height > 0')
        rotate.click()


def exercise_builder_fallback(browser,url):
    page=browser.new_page(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    page.add_init_script("""const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type, ...args) {
        return type === 'webgl2' ? null : original.call(this,type,...args);
      };""")
    requests=[]
    page.on('request',lambda req:requests.append(req.url))
    open_route(page,url,'cost-builder')
    viewport=page.locator('.builder-viewport')
    viewport.scroll_into_view_if_needed()
    expect(viewport).to_have_attribute('data-scene-status','fallback')
    expect(viewport.locator('img')).to_be_visible()
    expect(viewport.locator('[data-rotate]')).to_be_hidden()
    page.get_by_role('button',name='Excavation equipment').tap()
    expect(page.locator('.builder-subtotal')).to_contain_text('$6,400.00')
    for route,kind in [('dna','refinery'),('equipment','excavation'),('riskcase','risk')]:
        open_route(page,url,route)
        scene=page.locator(f'[data-scene="{kind}"]')
        scene.scroll_into_view_if_needed()
        expect(scene).to_have_attribute('data-scene-status','fallback')
        assert any(req.endswith(f'/assets/graphics/{kind}-study.webp') for req in requests),kind
        if kind=='refinery':
            expect(page.locator('.refinery-view-actions')).to_be_hidden()
            page.get_by_role('button',name='Generator and fuel').tap()
            expect(page.locator('.classification-result')).to_contain_text('Semi-variable')
    page.locator('[data-case="2"]').tap()
    expect(page.locator('.funding-outcome')).to_contain_text('$49,560')
    assert not any('/scripts/vendor/' in req for req in requests)
    page.close()


def main():
    server = None
    url = environ.get('COURSE_URL')
    if not url:
        handler = partial(QuietHandler,directory=str(ROOT))
        server = ThreadingHTTPServer(('127.0.0.1',0),handler)
        Thread(target=server.serve_forever,daemon=True).start()
        url=f'http://127.0.0.1:{server.server_port}/'
    capture = environ.get('CAPTURE_DIR')
    out = Path(capture) if capture else None
    if out:
        out.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=environ.get('CHROMIUM_PATH'),
                                  args=['--no-sandbox','--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':1440,'height':1000},accept_downloads=True)
        page.set_default_timeout(10000)
        issues=[]
        third_party=[]
        origin=urlparse(url).netloc
        page.on('pageerror',lambda e:issues.append(str(e)))
        page.on('console',lambda m:issues.append(m.text) if m.type=='error' else None)
        page.on('response',lambda r:issues.append(f'{r.status}: {r.url}') if r.status>=400 else None)
        page.on('requestfailed',lambda r:issues.append(f'{r.failure}: {r.url}') if r.failure!='net::ERR_ABORTED' else None)
        page.on('request',lambda r:third_party.append(r.url) if urlparse(r.url).netloc not in (origin,'') else None)
        for width in WIDTHS:
            page.set_viewport_size({'width':width,'height':1000 if width>768 else 844})
            for route in MODULES+TOPICS:
                open_route(page,url,route)
                verify_layout(page,route,width)
                if out and route in MODULES and width in (390,1440):
                    number=MODULES.index(route)+1
                    page.screenshot(path=out/f'Module_{number}_{"Mobile" if width==390 else "Desktop"}.png',animations='disabled')
                if out and width==1440:
                    for label,selector in CAPTURES.get(route,[]):
                        page.locator(selector).screenshot(path=out/f'{label}.png',animations='disabled')
            print(f'{width}px: {len(MODULES)+len(TOPICS)} routes passed',flush=True)
        exercise_ui(page,url)
        exercise_builder_fallback(browser,url)
        assert not issues,issues
        assert not third_party,third_party
        print('Interactions, downloads, reduced motion, request and console checks passed.',flush=True)
    if server:
        server.shutdown()


if __name__=='__main__':
    main()
