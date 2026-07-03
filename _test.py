# -*- coding: utf-8 -*-
"""平衡管线助手原型 · 交互自检（Playwright）
真实模拟点击/输入，验证状态机与对话模拟链路。
"""
from playwright.sync_api import sync_playwright
import sys

URL = 'file:///C:/Users/jasonlyan/Desktop/DOC/prototype/index.html'
PASS, FAIL = [], []

def check(name, cond, extra=''):
    (PASS if cond else FAIL).append(name)
    print(f"{'[OK]  ' if cond else '[FAIL] '} {name} {extra}")

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 1440, 'height': 1024})
    page.goto(URL, wait_until='networkidle')
    page.wait_for_timeout(600)

    # ---- T1: 首页渲染 ----
    check('T1 首页有平衡管线助手卡', page.locator('.agent-card').count() >= 4)

    # ---- T2: 真实点击平衡管线助手卡 → 进 intent ----
    page.locator('.agent-card').first.click()
    page.wait_for_timeout(400)
    check('T2 点助手卡进 intent', page.evaluate("state.screenId") == 'intent')
    check('T2 intent 有意图表单卡', page.locator('text=调整预期确认').count() > 0)
    check('T2 阶段条高亮确定预期', '确定预期' in page.evaluate("document.querySelector('.stage-dot.active')?.parentElement?.innerText"))

    # ---- T3: 点「确认预期」真实点击 action 按钮 ----
    page.locator('button[data-action="0"]').click()
    page.wait_for_timeout(1700)
    check('T3 点确认后切到 data', page.evaluate("state.screenId") == 'data')
    check('T3 data 有拉数进度卡', page.locator('text=拉数进度').count() > 0)
    check('T3 产物数据快照已点亮', page.evaluate("document.querySelectorAll('.product-item.lit').length") == 1)

    # ---- T4: data → 点开始算方案 → pilot ----
    page.locator('button[data-action="0"]').click()
    page.wait_for_timeout(1700)
    check('T4 切到 pilot', page.evaluate("state.screenId") == 'pilot')
    check('T4 pilot 有3个方案卡', page.locator('.plan-card').count() == 3)
    # 卡点① 标识
    check('T4 pilot 显示人工卡点', page.locator('text=人工卡点').count() > 0)
    # 确认按钮初始 disabled
    btns_disabled = page.evaluate("Array.from(document.querySelectorAll('[data-action]')).map(b=>b.disabled)")
    check('T4 pilot 初始确认按钮 disabled', btns_disabled[0] == True, str(btns_disabled))

    # ---- T5: 选方案A → 按钮激活 ----
    page.locator('.plan-card[data-plan="A"]').click()
    page.wait_for_timeout(200)
    check('T5 选A后 selectedPlan=A', page.evaluate("state.selectedPlan") == 'A')
    check('T5 选A后 A卡有 selected 类', page.evaluate("document.querySelector('.plan-card.selected')?.dataset.plan") == 'A')
    btns_disabled2 = page.evaluate("Array.from(document.querySelectorAll('[data-action]')).map(b=>b.disabled)")
    check('T5 选A后确认按钮激活', not all(btns_disabled2), str(btns_disabled2))

    # ---- T6: 发送消息 → AI 回复 ----
    before_msgs = page.evaluate("state.messages.length")
    page.fill('#input', '方案A会不会削过头')
    page.locator('#send').click()
    page.wait_for_timeout(1200)
    after_msgs = page.evaluate("state.messages.length")
    last_role = page.evaluate("state.messages[state.messages.length-1].role")
    check('T6 发消息后消息+2(用户+AI)', after_msgs - before_msgs == 2, f'{before_msgs}->{after_msgs}')
    check('T6 最后一条是 AI', last_role == 'ai')

    # ---- T7: 点确认并继续 → config（卡点①越过）----
    page.locator('button[data-action="0"]').click()
    page.wait_for_timeout(1700)
    check('T7 越过卡点①切到 config', page.evaluate("state.screenId") == 'config')
    check('T7 config 有 Diff 卡', page.locator('text=配置 Diff').count() > 0)
    check('T7 config 产物点亮3项', page.evaluate("document.querySelectorAll('.product-item.lit').length") == 3)

    # ---- T8: 未选方案时确认按钮 disabled（拦截机制）----
    page.evaluate("goToScreen('pilot')")
    page.wait_for_timeout(300)
    d0 = page.evaluate('document.querySelector(\'button[data-action="0"]\').disabled')
    check('T8 未选方案时确认按钮 disabled', d0 == True)
    check('T8 未选方案时修改按钮可点', page.evaluate('document.querySelector(\'button[data-action="1"]\').disabled') == False)
    page.evaluate("selectPlan('A')")
    page.wait_for_timeout(100)
    d1 = page.evaluate('document.querySelector(\'button[data-action="0"]\').disabled')
    check('T8 选A后确认按钮激活', d1 == False)

    # ---- T9: 全流程推进到 verdict 并拍板 ----
    for sid, act in [('config', 0), ('docs', 0), ('effect', 0)]:
        page.evaluate(f"goToScreen('{sid}')")
        page.wait_for_timeout(300)
        # pilot 需先选方案才能过，但 config/docs/effect 的 action0 不需选
        if sid == 'config':
            page.locator('button[data-action="0"]').click()
        else:
            page.locator('button[data-action="0"]').click()
        page.wait_for_timeout(1700)
    # 此时应在 verdict（effect 的 action0 是"生成有效性报告"→verdict）
    check('T9 流程推进到 verdict', page.evaluate("state.screenId") == 'verdict')
    check('T9 verdict 有达标卡', page.locator('text=达标 VALIDATED').count() > 0)
    check('T9 verdict 产物全亮(6项)', page.evaluate("document.querySelectorAll('.product-item.lit').length") == 6)
    # 卡点③拍板
    page.evaluate("goToScreen('verdict')")
    page.wait_for_timeout(300)
    page.locator('button[data-action="0"]').click()  # 判定有效并归档
    page.wait_for_timeout(1700)
    check('T9 拍板后 finished=true', page.evaluate("state.finished") == True)
    check('T9 显示流程闭环提示', page.locator('text=全流程已闭环').count() > 0)

    # ---- T10: 遥控器导航 ----
    page.evaluate("goHub()")
    page.wait_for_timeout(300)
    check('T10 遥控器存在', page.locator('#remote').count() == 1)
    check('T10 回到 hub', page.evaluate("state.view") == 'hub')

    # ---- 截图各屏（顺便存档）----
    for sid in ['intent', 'pilot', 'config', 'verdict']:
        page.evaluate(f"goToScreen('{sid}')")
        page.wait_for_timeout(500)
        page.screenshot(path=f'_shots/pw_{sid}.png')
    check('T10 截图生成', all(__import__('os').path.exists(f'_shots/pw_{s}.png') for s in ['intent','pilot','config','verdict']))

    browser.close()

print(f"\n==== 结果: {len(PASS)} 通过 / {len(FAIL)} 失败 ====")
if FAIL:
    print("失败项:", FAIL)
    sys.exit(1)
