#!/usr/bin/env python3
"""Builds test/demo/state.json: a fictional novel (《雾港的最后一班船》) for the README screenshots.
Nothing here comes from a real book. Run: python3 test/demo/make-state.py"""
import json, os

ROOT = '~/小说/雾港的最后一班船'
_id = [0]
def nid(prefix='e'):
    _id[0] += 1
    return f'{prefix}{_id[0]}'

def E(c, v, s='AI', why=None, lock=False, fresh=False):
    e = {'id': nid(), 'c': c, 'v': v, 's': s}
    if why: e['why'] = why
    if lock: e['lock'] = True
    if fresh: e['fresh'] = True
    return e

TITLES = ['雾起', '失踪者名单', '旧船票', '夜班电台', '海燕号', '老陈的沉默', '潮汐表', '空着的三号舱', '派出所的门', '退潮', '灯塔下的信', '最后一班船的乘客']
CHARS = [5230, 6120, 5880, 6410, 7050, 5560, 6230, 6890, 5970, 6340, 7210, 6100]
STATUS = ['ok'] * 10 + ['changed', 'new']

chapters = []
for i, (t, n) in enumerate(zip(TITLES, CHARS), start=1):
    chapters.append({
        'n': i, 'title': t, 'file': f'正文/第{i:02d}章-{t}.md', 'chars': n, 'status': STATUS[i - 1],
        'analyzedAt': f'2026-11-{10 + i // 2:02d}T20:{10 + i:02d}:00+01:00' if STATUS[i - 1] == 'ok' else None,
        'style': {'paras': 38 + i * 2, 'long': (i * 3) % 5, 'shortRuns': (i * 2) % 4, 'chained': (i * 5) % 7, 'seemsLike': (i * 7) % 6},
    })
for c in chapters:
    if c['analyzedAt'] is None: del c['analyzedAt']

progress = {
    1: '周明远在雾港海事档案馆接到一只没有署名的木匣，里面是一张十二年前的船票。',
    2: '他在失踪者名单里找到了姐姐周婉的名字，旁边的备注栏被人撕掉了。',
    3: '船票的编号对应海燕号最后一个航次，但档案里那一天根本没有出航记录。',
    4: '许晚晴在夜班电台播出了一条关于旧船票的听众来信，周明远循声找到了她。',
    5: '两人登上停靠在废码头的海燕号，在三号舱发现了新鲜的脚印。',
    6: '老陈一口咬定那晚的船空载，却在无意间说出了舱内的茶杯数目。',
    7: '周明远从潮汐表里发现，海燕号那晚的出航时间与退潮窗口根本对不上。',
    8: '三号舱的床板下压着一本被水泡过的乘客登记簿，只剩半页能读。',
    9: '韩警官劝他们停手，同时悄悄把一份旧案卷放进了档案馆的投递箱。',
    10: '退潮时露出了沉在码头下的救生圈，上面刻着周婉的缩写。',
    11: '灯塔守卫室的墙缝里有一封没有寄出的信，字迹和船票背面的相同。',
    12: '周明远和许晚晴决定搭上雾港最后一班船，去信里写的那座岛。',
}

def P(k, v, s='AI', lock=False):
    d = {'k': k, 'v': v, 's': s}
    if lock: d['lock'] = True
    return d

people = [
    {'name': '周明远', 'short': '明远', 'aliases': ['小周', '档案员'], 'meta': '34 岁，雾港海事档案馆档案员', 'from': 1, 'main': True, 'offstage': False,
     'persona': [P('性格', '谨慎、爱核对细节，遇到情绪问题习惯先查资料再表态', '设定', True), P('说话方式', '句子短，常用「按记录」「有出处吗」开头', 'AI'), P('底线', '不伪造档案，也不替别人保管秘密', '设定', True), P('动机', '找到十二年前姐姐周婉最后一次出航的真相', '大纲')],
     'attrs': [
        {'k': '所在地', 'type': '文字', 'h': [E(1, '雾港档案馆', '设定'), E(5, '废码头海燕号', 'AI', '第五章登船'), E(12, '雾港客运码头', 'AI', fresh=True)]},
        {'k': '线索进度', 'type': '等级', 'h': [E(1, '0 / 5', '设定'), E(3, '1 / 5'), E(7, '2 / 5'), E(10, '3 / 5'), E(11, '4 / 5', fresh=True)]},
        {'k': '随身物品', 'type': '清单', 'h': [E(1, '档案馆钥匙', '设定'), E(3, '档案馆钥匙、旧船票'), E(8, '档案馆钥匙、旧船票、半页登记簿'), E(11, '档案馆钥匙、旧船票、半页登记簿、灯塔来信', 'AI', fresh=True)]},
        {'k': '晕船程度', 'type': '数字', 'h': [E(1, '8', '设定', '锁定规则：他从不下海', True), E(5, '8'), E(12, '9', 'AI', '决定乘船出海，但提前吃了药', fresh=True)]},
     ],
     'events': [E(0, '十二年前，姐姐周婉搭乘海燕号后失踪，他当时在外地读书，没有赶上最后一面。', '设定'), E(1, '收到匿名木匣，里面是一张十二年前的船票。'), E(3, '发现船票编号与档案对不上。'), E(5, '第一次登上海燕号，克服了晕船。'), E(9, '拒绝韩警官「到此为止」的劝告。'), E(11, '读到灯塔来信，确认姐姐曾在灯塔停留。', 'AI', fresh=True)]},
    {'name': '许晚晴', 'short': '晚晴', 'aliases': ['晚晴姐', 'DJ 晚晴'], 'meta': '29 岁，雾港电台夜班主持人', 'from': 4, 'main': True, 'offstage': False,
     'persona': [P('性格', '嘴快心细，对不公平的事坐不住', '设定', True), P('说话方式', '播音腔和日常口吻切换自如，紧张时会不自觉哼调子', 'AI'), P('底线', '不拿听众的隐私做节目', '设定'), P('动机', '想让雾港那些没有答案的旧事被听见', 'AI')],
     'attrs': [
        {'k': '所在地', 'type': '文字', 'h': [E(4, '雾港电台', '设定'), E(5, '废码头海燕号'), E(12, '雾港客运码头', fresh=True)]},
        {'k': '线索进度', 'type': '等级', 'h': [E(4, '1 / 5', '设定'), E(8, '2 / 5'), E(11, '3 / 5')]},
        {'k': '信任度（对周明远）', 'type': '数字', 'h': [E(4, '3'), E(6, '5', 'AI', '一起被老陈拒之门外'), E(9, '7'), E(12, '8', 'AI', fresh=True)]},
     ],
     'events': [E(4, '把听众来信念上了电台，意外引来周明远。'), E(6, '被老陈赶出门后，坚持第二天又去。'), E(9, '在派出所门口与韩警官发生争执。'), E(12, '决定陪周明远出海。', 'AI', fresh=True)]},
    {'name': '陈海生', 'short': '老陈', 'aliases': ['陈船长', '老陈'], 'meta': '61 岁，海燕号前船长，现守着废码头的小卖部', 'from': 5, 'main': False, 'offstage': False,
     'persona': [P('性格', '沉默、护短、嘴硬心软', '设定'), P('说话方式', '方言重，爱用反问，从不主动提那晚的事', 'AI'), P('底线', '不让年轻人再下海', 'AI')],
     'attrs': [{'k': '所在地', 'type': '文字', 'h': [E(5, '废码头小卖部', '设定')]}, {'k': '知情程度', 'type': '等级', 'h': [E(5, '隐瞒'), E(6, '露出破绽'), E(10, '松口', 'AI', '看到救生圈后沉默了很久')]}],
     'events': [E(0, '海燕号最后一个航次的船长。', '设定'), E(6, '无意间说出了舱内的茶杯数目。'), E(10, '把周婉留下的那只茶杯交了出来。')]},
    {'name': '韩立', 'short': '韩警官', 'aliases': ['韩所长'], 'meta': '41 岁，雾港派出所所长', 'from': 9, 'main': False, 'offstage': False,
     'persona': [P('性格', '克制、讲程序，不爱解释', '设定'), P('说话方式', '官话多，偶尔漏出一句关心', 'AI')],
     'attrs': [{'k': '立场', 'type': '文字', 'h': [E(9, '劝阻', '设定'), E(11, '暗中放行', 'AI', fresh=True)]}],
     'events': [E(9, '劝两人停手，同时把旧案卷放进投递箱。'), E(11, '没有收走他们借的潜水灯。', 'AI', fresh=True)]},
    {'name': '周婉', 'short': '周婉', 'aliases': ['姐姐'], 'meta': '十二年前失踪，时年 24 岁', 'from': 0, 'main': False, 'offstage': True,
     'persona': [P('性格', '外向、爱写信、总把事情想得太简单', '设定')],
     'attrs': [], 'events': [E(0, '搭乘海燕号后失踪。', '设定'), E(11, '灯塔来信的落款是她的名字。', 'AI', fresh=True)]},
]

def R(a, b, social, ab, ba):
    return {'id': nid('r'), 'a': a, 'b': b, 'social': social, 'ab': ab, 'ba': ba}

relations = [
    R('周明远', '许晚晴', [E(4, '陌生人', '设定'), E(5, '合作者', 'AI', '一起登船'), E(9, '搭档', 'AI', '拒绝停手')],
      [E(4, '戒备', 'AI', '她把他的事念到了电台上'), E(6, '信任'), E(12, '依赖', 'AI', fresh=True)],
      [E(4, '好奇'), E(6, '同情', 'AI', '看他一次次被拒绝'), E(12, '决心', 'AI', fresh=True)]),
    R('周明远', '陈海生', [E(0, '旧识', '设定'), E(5, '线人', 'AI')],
      [E(5, '怀疑'), E(10, '谅解', 'AI', '他交出了茶杯')],
      [E(5, '回避'), E(7, '愧疚', 'AI', '提到周婉时手抖了一下'), E(10, '解脱')]),
    R('周明远', '韩立', [E(9, '劝阻者', 'AI')], [E(9, '不信任')], [E(9, '克制'), E(11, '默许', 'AI', fresh=True)]),
    R('许晚晴', '韩立', [E(9, '对手', 'AI', '派出所门口的争执')], [E(9, '愤怒'), E(11, '困惑', 'AI', fresh=True)], [E(9, '无奈')]),
    R('周明远', '周婉', [E(0, '姐弟', '设定')], [E(0, '亏欠', '设定'), E(11, '想念', 'AI', fresh=True)], [E(11, '牵挂', 'AI', '来信里反复问弟弟吃得好不好', fresh=True)]),
]

timeline = [
    {'c': 1, 'label': '十月初 · 周一', 'anchors': ['周一', '十月初'], 's': 'AI'},
    {'c': 2, 'label': '同一周 · 周二', 'anchors': ['第二天'], 's': 'AI'},
    {'c': 3, 'label': '十月第二周', 'anchors': ['一周后'], 's': 'AI'},
    {'c': 4, 'label': '十月第二周 · 深夜', 'anchors': ['夜班', '凌晨'], 's': 'AI'},
    {'c': 5, 'label': '十月中旬 · 周六', 'anchors': ['周六'], 's': 'AI'},
    {'c': 6, 'label': '十月中旬 · 周日', 'anchors': ['第二天'], 's': 'AI'},
    {'c': 7, 'label': '十月下旬', 'anchors': ['几天后'], 's': 'AI'},
    {'c': 8, 'label': '十月下旬 · 退潮日', 'anchors': ['傍晚'], 's': 'AI'},
    {'c': 9, 'label': '十月底', 'anchors': ['十月底'], 's': 'AI'},
    {'c': 10, 'label': '十一月初', 'anchors': ['十一月三号'], 's': 'AI'},
    {'c': 11, 'label': '十一月初 · 当夜', 'anchors': ['当夜'], 's': 'AI'},
    {'c': 12, 'label': '十一月五号', 'anchors': ['最后一班船'], 's': 'AI'},
]

milestones = [
    {'id': nid('m'), 'title': '周明远收到匿名木匣', 'plan': '1', 'reached': 1},
    {'id': nid('m'), 'title': '周明远与许晚晴相遇', 'plan': '4', 'reached': 4},
    {'id': nid('m'), 'title': '第一次登上海燕号', 'plan': '5', 'reached': 5},
    {'id': nid('m'), 'title': '老陈露出破绽', 'plan': '6–7', 'reached': 6},
    {'id': nid('m'), 'title': '找到周婉留下的救生圈', 'plan': '9', 'reached': 10},
    {'id': nid('m'), 'title': '读到灯塔来信', 'plan': '11', 'reached': 11},
    {'id': nid('m'), 'title': '登上最后一班船', 'plan': '12–13', 'reached': 12},
    {'id': nid('m'), 'title': '抵达小岛，见到当年的幸存者', 'plan': '16'},
    {'id': nid('m'), 'title': '周明远在潮水里放下船票', 'plan': '20'},
]

foreshadow = [
    {'id': nid('f'), 'title': '被撕掉的备注栏', 'detail': '失踪者名单里周婉那一行的备注被人撕掉，边缘有蓝色墨水。', 'planted': 2, 'resolved': 9, 'note': '韩警官放进投递箱的旧案卷里有完整的名单', 's': 'AI'},
    {'id': nid('f'), 'title': '三号舱的茶杯', 'detail': '老陈随口说舱里有四只茶杯，但空载的船不该有人用过。', 'planted': 6, 'resolved': 10, 'note': '老陈交出了周婉用过的第四只', 's': 'AI'},
    {'id': nid('f'), 'title': '半页登记簿', 'detail': '被水泡过的乘客登记簿只剩下半页，最后一行的姓氏被晕开。', 'planted': 8, 's': 'AI'},
    {'id': nid('f'), 'title': '船票背面的字迹', 'detail': '船票背面有一行铅笔字，与灯塔来信的笔迹相同。', 'planted': 3, 's': '手写'},
    {'id': nid('f'), 'title': '韩警官的旧伤', 'detail': '他握笔时右手总在回避，似乎与某次出海事故有关。', 'planted': 9, 's': 'AI'},
]

PLANS = [
    '周明远收到匿名木匣，里面是一张十二年前的船票。',
    '在档案里找到失踪者名单，周婉的备注栏被撕掉。',
    '核对船票编号，发现海燕号那天没有出航记录。',
    '许晚晴在电台读了听众来信，两人第一次见面。',
    '一起登上废码头的海燕号。',
    '拜访老陈，被拒绝，但留下一个破绽。',
    '用潮汐表证明出航时间不合理。',
    '在三号舱发现登记簿。',
    '韩警官劝他们停手。',
    '退潮时找到沉入码头下的救生圈。',
    '灯塔里的信。',
    '决定搭最后一班船出海。',
    '航程中遇到雾，船员的态度出现反常。',
    '夜里船停在无名的小岛旁。',
    '上岸，遇见当年的幸存者。',
    '幸存者讲述那一晚发生的事。',
    '周明远发现姐姐的选择。',
    '返航，雾散。',
    '与韩警官最后一次对话。',
    '在潮水里放下旧船票。',
]
ACTUAL = {
    1: '周明远在档案馆收到没有署名的木匣，里面是一张十二年前的海燕号船票。',
    2: '周明远翻出失踪者名单，周婉那一行的备注被撕掉。',
    3: '船票编号对应海燕号最后一个航次，但那天的出航记录是空的。',
    4: '许晚晴在深夜电台里念了那张船票的来信；周明远循声找上门。',
    5: '两人登上废码头的海燕号，在三号舱看到新鲜脚印。',
    6: '老陈否认那晚有人上船，却说错了舱里茶杯的数量。',
    7: '周明远用潮汐表算出那晚不可能出航。',
    8: '在三号舱床板下发现被水泡过的半页登记簿。',
    9: '韩警官劝阻，暗中把旧案卷放进了投递箱。',
    10: '退潮露出沉在码头下的救生圈，刻着周婉的缩写。',
    11: '灯塔守卫室的墙缝里藏着一封没有寄出的信。',
    12: '周明远和许晚晴决定搭最后一班船去信里提到的岛。',
}
DEV = {9: '计划里「找到救生圈」在第九章，实际推到了第十章；第九章用来写韩警官的警告。', 12: '计划第十二章写登船，实际只写到决定登船。'}
outline = []
for i, plan in enumerate(PLANS, start=1):
    row = {'c': i, 'plan': plan, 'actual': ACTUAL.get(i, '')}
    if i in DEV: row['deviation'] = DEV[i]
    outline.append(row)

issues = [
    {'id': nid('i'), 'kind': 'fact', 'title': '周明远的晕船程度前后不一致', 'detail': '第 5 章他在甲板上站了一整夜没有不适，第 7 章又写他「一上船就吐」。规则里写明他晕船，需要决定哪一章要改。', 'c': 5, 'from': '第 7 章分析', 'draft': '请核对第 5 章和第 7 章里周明远晕船的描写，统一成「晕船但硬撑」，并给出需要改动的句子。'},
    {'id': nid('i'), 'kind': 'time', 'title': '第 10 章的日期与潮汐表冲突', 'detail': '第 7 章算出的退潮日是十月二十八日，第 10 章写「十一月三号退潮」。', 'c': 10, 'from': '时间线检查', 'draft': '第 10 章写的是十一月三号退潮，但第 7 章的潮汐表算出退潮在十月二十八日。请先判断哪一边要改，再给修改方案。'},
    {'id': nid('i'), 'kind': 'foreshadow', 'title': '「半页登记簿」到现在都没有交代', 'detail': '第 8 章埋下的登记簿已经隔了 4 章，大纲里也没有安排它的回收章节。', 'c': 8, 'from': '伏笔检查', 'draft': '「半页登记簿」第 8 章出现后一直没有回收，请建议在哪一章让它被读出最后一行，并说明怎么衔接。'},
    {'id': nid('i'), 'kind': 'outline', 'title': '第 9 章与大纲不一致', 'detail': '大纲写「找到救生圈」，正文改成了韩警官的警告。', 'c': 9, 'from': '第 9 章分析', 'draft': '第 9 章没有按大纲写救生圈，请更新大纲，把救生圈挪到第 10 章。'},
    {'id': nid('i'), 'kind': 'stale', 'title': '第 11 章修改后，第 12 章可能过期', 'detail': '第 11 章刚改过，第 12 章还没重新分析。', 'c': 12, 'from': '章节状态', 'draft': '请在重新分析第 12 章后，检查它和第 11 章的衔接。'},
]

facts = [
    {'id': '', 'kind': '人物 · 周明远 · 第11章', 'text': '随身物品多了一封灯塔来信。'},
    {'id': '', 'kind': '关系 · 周明远 → 许晚晴 · 第12章', 'text': '情绪从「信任」变成「依赖」。'},
    {'id': '', 'kind': '人物 · 韩立 · 第11章', 'text': '立场从「劝阻」变成「暗中放行」。'},
    {'id': '', 'kind': '关系 · 周明远 ← 周婉 · 第11章', 'text': '来信里反复问弟弟吃得好不好。'},
]
# point facts at real fresh entries
fresh_ids = []
for p in people:
    for a in p['attrs']:
        fresh_ids += [e['id'] for e in a['h'] if e.get('fresh')]
    fresh_ids += [e['id'] for e in p['events'] if e.get('fresh')]
for r in relations:
    for key in ('ab', 'ba'):
        fresh_ids += [e['id'] for e in r[key] if e.get('fresh')]
for f, i in zip(facts, fresh_ids): f['id'] = i

route = {'provider': 'antigravity', 'model': 'gemini-4-hydrogen', 'effort': 'high'}
story = {
    'book': {'root': ROOT, 'title': '雾港的最后一班船', 'genre': '悬疑 · 现代', 'chapterDir': '正文', 'outlineFile': '大纲.md', 'styleFile': '文风规范.md',
             'rules': ['海燕号最后一个航次是十二年前的十一月三日。', '周明远晕船，从不主动下海。', '雾港镇内手机信号良好，只有灯塔周围没有。'],
             'attributeKeys': [{'k': '所在地', 'type': '文字'}, {'k': '线索进度', 'type': '等级'}, {'k': '随身物品', 'type': '清单'}],
             'mainCharacters': ['周明远', '许晚晴']},
    'chapters': chapters, 'words': sum(CHARS), 'progress': progress, 'people': people, 'relations': relations,
    'timeline': timeline, 'milestones': milestones, 'foreshadow': foreshadow, 'outline': outline, 'issues': issues,
    'resolved': ['第 3 章里「海燕号」与「海燕」的写法不统一', '周明远的年龄在第 1 章和第 2 章不一致'],
    'facts': facts,
    'analysis': {'running': False, 'queue': [], 'route': route, 'routeFrom': 'default', 'defaultRoute': route},
}
books = [
    {'root': ROOT, 'title': '雾港的最后一班船', 'genre': '悬疑 · 现代', 'chapters': 12, 'words': sum(CHARS), 'analyzed': 10},
    {'root': '~/小说/云上的邮差', 'title': '云上的邮差', 'genre': '奇幻 · 治愈', 'chapters': 8, 'words': 41200, 'analyzed': 8},
    {'root': '~/小说/第四纪元的春天', 'title': '第四纪元的春天', 'genre': '科幻', 'chapters': 21, 'words': 132500, 'analyzed': 21},
]
state = {'kind': 'book', 'state': story, 'books': books, 'via': 'selected'}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'state.json')
json.dump(state, open(out, 'w'), ensure_ascii=False, indent=1)
print('wrote', out)
