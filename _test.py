# -*- coding: utf-8 -*-
"""Agent 助手原型 · 交互自检（平衡回归 + 皮肤新功能）"""
from playwright.sync_api import sync_playwright
import sys, io

URL = 'file:///C:/Users/jasonlyan/Desktop/DOC/prototype/index.html'
PASS, FAIL = [], []
log_lines = []
def log(s): log_lines.append(s); sys.stdout.buffer.write((s+'\n').encode('utf-8'))

def check(name, cond, extra=''):
    (PASS if cond else FAIL).append(name)
    log(f"{'[OK]   ' if cond else '[FAIL] '} {name} {extra}")

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width':1440,'height':1024})
    page.goto(URL, wait_until='networkidle'); page.wait_for_timeout(600)

    # ========= 平衡管线回归 =========
    log("===== 平衡管线回归 =====")
    page.locator('.agent-card').first.click(); page.wait_for_timeout(400)
    check('B1 进 balance intent', page.evaluate('state.screenId')=='intent')
    check('B1 意图表单卡', page.locator('text=调整预期确认').count()>0)
    page.locator('button[data-action="0"]').click(); page.wait_for_timeout(1700)
    check('B2 →data', page.evaluate('state.screenId')=='data')
    page.locator('button[data-action="0"]').click(); page.wait_for_timeout(1700)
    check('B3 →pilot', page.evaluate('state.screenId')=='pilot')
    check('B3 3方案卡', page.locator('.plan-card').count()==3)
    page.locator('.plan-card[data-plan="A"]').click(); page.wait_for_timeout(200)
    check('B4 选A激活', page.evaluate('document.querySelector(\'button[data-action="0"]\').disabled')==False)
    page.locator('button[data-action="0"]').click(); page.wait_for_timeout(1700)
    check('B5 →config', page.evaluate('state.screenId')=='config')
    check('B5 Diff卡', page.locator('text=配置 Diff 预览').count()>0)
    # 推进到 verdict
    for sid in ['config','docs','effect']:
        page.evaluate(f"goToScreen('{sid}')"); page.wait_for_timeout(200)
        page.locator('button[data-action="0"]').click(); page.wait_for_timeout(1700)
    check('B6 →verdict', page.evaluate('state.screenId')=='verdict')
    check('B6 达标卡', page.locator('text=达标 VALIDATED').count()>0)
    page.evaluate("goToScreen('verdict')"); page.wait_for_timeout(200)
    page.locator('button[data-action="0"]').click(); page.wait_for_timeout(1700)
    check('B7 finished', page.evaluate('state.finished')==True)

    # ========= 皮肤管线新功能 =========
    log("===== 皮肤管线 =====")
    page.evaluate("goHub()"); page.wait_for_timeout(400)
    # 点皮肤助手卡
    skin_card = page.locator('.agent-card', has_text='皮肤管线助手')
    skin_card.click(); page.wait_for_timeout(400)
    check('S1 进 skin brief', page.evaluate('state.assistantId')=='skin' and page.evaluate('state.screenId')=='brief')
    check('S1 左栏标题=皮肤管线助手', '皮肤管线助手' in page.evaluate('document.querySelector("aside h2")?.innerText'))
    check('S1 阶段条=5阶段', page.evaluate('currentAssistant().stages.length')==5)
    check('S1 前策材料卡', page.locator('text=前策材料').count()>0)
    check('S1 凤求凰主题', page.locator('text=凤求凰').count()>0)
    check('S1 概念草案2版', page.locator('text=剑舞流光').count()>0 and page.locator('text=鹤唳九霄').count()>0)
    # 产物点亮数
    check('S1 产物点亮1项', page.evaluate('document.querySelectorAll(".product-item.lit").length')==1)

    # 推进 design（卡点①）
    page.locator('button[data-action="0"]').click(); page.wait_for_timeout(1700)
    check('S2 →design', page.evaluate('state.screenId')=='design')
    check('S2 人工卡点标识', page.locator('text=人工卡点').count()>0)
    check('S2 5类设计文档', page.locator('text=角色演绎').count()>0 and page.locator('text=特效').count()>0 and page.locator('text=语音').count()>0)
    check('S2 手感卡', page.locator('text=白盒手感卡').count()>0 or page.locator('text=关键帧数').count()>0)
    check('S2 产物点亮3项', page.evaluate('document.querySelectorAll(".product-item.lit").length')==3)

    # 推进 make（卡点②）
    page.locator('button[data-action="0"]').click(); page.wait_for_timeout(1700)
    check('S3 →make', page.evaluate('state.screenId')=='make')
    check('S3 表现层Diff卡', page.locator('text=表现层 Track Diff').count()>0)
    check('S3 白名单校验卡', page.locator('text=可改字段白名单校验').count()>0)
    check('S3 产物点亮4项', page.evaluate('document.querySelectorAll(".product-item.lit").length')==4)

    # 推进 verify
    page.locator('button[data-action="0"]').click(); page.wait_for_timeout(1700)
    check('S4 →verify', page.evaluate('state.screenId')=='verify')
    check('S4 验收清单', page.locator('text=三条红线').count()>0)
    check('S4 清晰度规范', page.locator('text=战场清晰规范').count()>0 or page.locator('text=清晰规范').count()>0)
    check('S4 产物点亮5项', page.evaluate('document.querySelectorAll(".product-item.lit").length')==5)

    # 推进 quality（卡点③）
    page.locator('button[data-action="0"]').click(); page.wait_for_timeout(1700)
    check('S5 →quality', page.evaluate('state.screenId')=='quality')
    check('S5 品质判断卡', page.locator('text=品质前置判断').count()>0)
    check('S5 复盘材料', page.locator('text=复盘材料').count()>0)

    # 推进 degrade
    page.locator('button[data-action="0"]').click(); page.wait_for_timeout(1700)
    check('S6 →degrade', page.evaluate('state.screenId')=='degrade')
    check('S6 退化分析卡', page.locator('text=退化分析').count()>0)
    check('S6 退化对照', page.locator('text=退化改动前后对照').count()>0)
    check('S6 产物点亮6项', page.evaluate('document.querySelectorAll(".product-item.lit").length')==6)

    # 推进 fixverify（闭环）
    page.locator('button[data-action="0"]').click(); page.wait_for_timeout(1700)
    check('S7 →fixverify', page.evaluate('state.screenId')=='fixverify')
    check('S7 修复结果卡', page.locator('text=修复结果对照').count()>0)
    page.locator('button[data-action="0"]').click(); page.wait_for_timeout(1700)
    check('S7 finished闭环', page.evaluate('state.finished')==True)

    # ========= 跨助手 + 遥控器 =========
    log("===== 跨助手 / 遥控器 =====")
    page.evaluate("goHub()"); page.wait_for_timeout(300)
    check('C1 回hub', page.evaluate('state.view')=='hub')
    # 遥控器跨助手跳转
    page.evaluate("enterAt('balance','verdict')"); page.wait_for_timeout(400)
    check('C2 遥控器跳balance:verdict', page.evaluate('state.assistantId')=='balance' and page.evaluate('state.screenId')=='verdict')
    page.evaluate("enterAt('skin','degrade')"); page.wait_for_timeout(400)
    check('C3 遥控器跳skin:degrade', page.evaluate('state.assistantId')=='skin' and page.evaluate('state.screenId')=='degrade')
    check('C3 遥控器存在', page.locator('#remote').count()==1)

    # 对话模拟（皮肤）
    before = page.evaluate('state.messages.length')
    page.fill('#input','这个退化还有别的可能原因吗')
    page.locator('#send').click(); page.wait_for_timeout(1200)
    after = page.evaluate('state.messages.length')
    check('C4 皮肤发消息+2', after-before==2, f'{before}->{after}')
    check('C4 末条AI', page.evaluate('state.messages[state.messages.length-1].role')=='ai')

    # 截图
    for asst,scr in [('balance','pilot'),('skin','brief'),('skin','design'),('skin','verify'),('skin','degrade')]:
        page.evaluate(f"enterAt('{asst}','{scr}')"); page.wait_for_timeout(500)
        page.screenshot(path=f'_shots/pw_{asst}_{scr}.png')
    import os
    check('C5 截图生成', all(os.path.exists(f'_shots/pw_{a}_{s}.png') for a,s in [('balance','pilot'),('skin','brief'),('skin','design'),('skin','verify'),('skin','degrade')]))

    browser.close()

log(f"\n==== 结果: {len(PASS)} 通过 / {len(FAIL)} 失败 ====")
if FAIL: log("失败项: "+str(FAIL))
# 写结果到文件
with open('_test_result.txt','w',encoding='utf-8') as f:
    f.write('\n'.join(log_lines))
sys.exit(1 if FAIL else 0)
