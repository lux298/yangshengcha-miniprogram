# -*- coding: utf-8 -*-
"""
D4 知识图谱原型数据构建脚本
- 以 review/ 下已审核记录为准重建 knowledge 段（结论/范围/出处/复核/版本/状态）
- 实体表：规范名 + 别名合并（同义去重），类型覆盖 茶类/工艺/成分/原料配料/冲泡参数/场景/症状/配方
- 关系表：主体—关系—客体—对应已审核词条—原始依据(来源/定位/摘录)—成立理由
- 校验：规范名不重复；关系主体/客体可解析到实体；引用词条存在；状态随词条级联
- 追溯链：结论 → 词条(K) → 关系(REL) → 原始资料(来源编号+定位+摘录)
"""
import json, glob, os, re, sys

BASE = os.path.dirname(os.path.abspath(__file__))
REVIEW_DIR = os.path.join(os.path.dirname(BASE), 'review')
EXTRACT = os.path.join(os.path.dirname(BASE), 'knowledge_extract.json')
OUT = os.path.join(BASE, 'data.json')

# ---------- 1. 读审核记录 ----------
reviews = {}
for f in glob.glob(os.path.join(REVIEW_DIR, '**', '*.json'), recursive=True):
    d = json.load(open(f, encoding='utf-8'))
    reviews[d['id']] = d

extract = {x['id']: x for x in json.load(open(EXTRACT, encoding='utf-8'))}

# ---------- 1b. 解析配方卡 recipes.js（配料/参数/场景的原始依据） ----------
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(BASE)))  # yangshengcha-miniprogram/
RECIPE_JS = os.path.join(ROOT, 'miniprogram', 'mock', 'recipes.js')

def _parse_recipes():
    txt = open(RECIPE_JS, encoding='utf-8').read()
    cards = {}
    for rid in ['R001', 'R002', 'R003', 'R004', 'R005', 'R006']:
        i = txt.find("recipe_id: '%s'" % rid)
        if i < 0:
            continue
        block = txt[i:i+1200]
        ing = re.findall(r"\{ name: '([^']+)', amount: '([^']+)' \}", block)
        wm = re.search(r'water_ml:\s*(\d+)', block)
        wt = re.search(r'water_temp_c:\s*(\d+)', block)
        bm = re.search(r'brew_minutes:\s*(\d+)', block)
        sc = re.search(r"scene:\s*'([^']+)'", block)
        tips = re.search(r"tips:\s*'((?:[^'\\]|\\.)*)'", block)
        cards[rid] = {
            'ingredients': ing,
            'water_ml': wm.group(1) if wm else '',
            'water_temp': wt.group(1) if wt else '',
            'brew_minutes': bm.group(1) if bm else '',
            'scene': sc.group(1) if sc else '',
            'tips': tips.group(1).replace("\\'", "'") if tips else '',
        }
    return cards

RECIPE_CARD = _parse_recipes()
K2R = {'K007': 'R001', 'K008': 'R002', 'K009': 'R003', 'K010': 'R004', 'K011': 'R005', 'K012': 'R006'}

# ---------- 2. 实体表种子 ----------
# (规范名, 别名, 类型, 备注)；配方节点额外带 recipe_id
ENTITIES = [
    # 茶类
    ('绿茶', '', '茶类', '不发酵，杀青灭活酶'),
    ('白茶', '', '茶类', '微发酵，萎凋干燥'),
    ('黄茶', '', '茶类', '轻发酵，闷黄工艺'),
    ('青茶', '乌龙茶,乌龙', '茶类', '半发酵，即乌龙'),
    ('红茶', '全发酵茶,全发酵', '茶类', '全发酵，别名全发酵茶'),
    ('黑茶', '后发酵茶', '茶类', '后发酵'),
    # 工艺
    ('杀青', '', '工艺', '灭活氧化酶，固定绿茶品质'),
    ('萎凋', '', '工艺', '散失鲜叶水分'),
    ('揉捻', '', '工艺', '揉出茶汁、成形'),
    ('发酵', '酶促氧化', '工艺', '多酚类酶促氧化'),
    ('后发酵', '', '工艺', '黑茶陈化阶段'),
    ('闷黄', '', '工艺', '黄茶特有闷黄工序'),
    ('干燥', '', '工艺', '定型与保藏'),
    # 成分
    ('茶多酚', '', '成分', '涩味主体，绿茶含量高'),
    ('咖啡因', '咖啡碱', '成分', '苦味与兴奋来源，别名咖啡碱'),
    ('茶黄素', '', '成分', '红茶发酵产物'),
    ('茶红素', '', '成分', '红茶发酵产物'),
    # 原料 / 配料
    ('生姜', '', '原料/配料', '药食同源'),
    ('红枣', '', '原料/配料', '药食同源，含糖需计入'),
    ('桂圆', '桂圆肉', '原料/配料', '药食同源'),
    ('枸杞', '枸杞子', '原料/配料', '药食同源'),
    ('菊花', '杭白菊', '原料/配料', '药食同源'),
    ('决明子', '炒决明子', '原料/配料', '药食同源，脾虚便泻者慎用'),
    ('陈皮', '', '原料/配料', '药食同源'),
    ('山楂', '干山楂', '原料/配料', '药食同源'),
    ('荷叶', '干荷叶', '原料/配料', '药食同源'),
    ('山药', '鲜山药', '原料/配料', '药食同源'),
    ('莲子', '莲子（去心）', '原料/配料', '药食同源'),
    ('芡实', '', '原料/配料', '药食同源'),
    ('粳米', '', '原料/配料', '谷物主料'),
    ('普洱', '熟普洱,熟普', '原料/配料', '黑茶类制成的茶底'),
    # 冲泡参数
    ('水温', '', '冲泡参数', '冲泡用水温度'),
    ('投茶量', '', '冲泡参数', '单位水量投茶克数'),
    ('浸泡时间', '', '冲泡参数', '焖泡时长'),
    ('洗茶', '', '冲泡参数', '润茶/醒茶动作'),
    # 场景
    ('办公室', '', '场景', '场景标签：办公室'),
    ('换季', '', '场景', '场景标签：换季'),
    ('饭后一杯', '饭后', '场景', '场景标签：饭后'),
    ('熬夜后', '', '场景', '场景标签：熬夜后'),
    ('睡前', '', '场景', '场景标签：睡前'),
    # 症状 / 诉求
    ('失眠', '', '症状', '症状科普，不诊断'),
    ('上火', '', '症状', '症状科普，不诊断'),
    ('胃胀', '吃撑了', '症状', '别名吃撑了，症状科普'),
    ('气血不足', '', '症状', '症状科普，不诊断'),
    ('眼睛干涩', '', '症状', '症状科普，不诊断'),
    ('消化不良', '', '症状', '症状科普，不诊断'),
    ('解腻', '', '诉求', '饮食场景诉求'),
    ('心慌心悸', '', '症状', '症状科普，不诊断'),
    ('手脚发凉', '', '症状', '关联词条已退回，暂停引用'),
    ('咳嗽', '', '症状', '关联词条已退回，暂停引用'),
]

RECIPE_ENTITIES = [
    ('R001', '生姜红枣茶', 'K007'),
    ('R002', '桂圆枸杞茶', 'K008'),
    ('R003', '菊花决明子茶', 'K009'),
    ('R004', '陈皮普洱', 'K010'),
    ('R005', '山楂荷叶茶', 'K011'),
    ('R006', '山药莲子芡实粥', 'K012'),
]

# ---------- 3. 关系表种子 ----------
# (主体, 关系, 客体, 对应词条, 成立理由)
RELATIONS = [
    # —— K001 六大茶类分类（茶底辨识）——
    ('绿茶', '工艺', '杀青', 'K001', '国标分类：绿茶属不发酵茶，核心工序为杀青灭活酶'),
    ('绿茶', '工艺', '干燥', 'K001', '国标分类：绿茶杀青后干燥定型'),
    ('白茶', '工艺', '萎凋', 'K001', '国标分类：白茶以萎凋为主要工序'),
    ('白茶', '工艺', '干燥', 'K001', '国标分类：白茶萎凋后干燥'),
    ('黄茶', '工艺', '闷黄', 'K001', '国标分类：闷黄是黄茶特有工序'),
    ('青茶', '工艺', '萎凋', 'K001', '国标分类：青茶（乌龙）含萎凋工序'),
    ('青茶', '工艺', '发酵', 'K001', '国标分类：青茶为半发酵茶'),
    ('青茶', '工艺', '揉捻', 'K001', '国标分类：青茶含揉捻成形工序'),
    ('红茶', '工艺', '萎凋', 'K001', '国标分类：红茶全发酵，先萎凋'),
    ('红茶', '工艺', '揉捻', 'K001', '国标分类：红茶萎凋后揉捻'),
    ('红茶', '工艺', '发酵', 'K001', '国标分类：发酵是红茶品质形成关键工序'),
    ('红茶', '工艺', '干燥', 'K001', '国标分类：红茶发酵后干燥'),
    ('黑茶', '工艺', '杀青', 'K001', '国标分类：黑茶先杀青'),
    ('黑茶', '工艺', '后发酵', 'K001', '国标分类：黑茶属后发酵茶'),
    ('黑茶', '工艺', '干燥', 'K001', '国标分类：黑茶干燥后陈化'),
    # —— K003 红茶绿茶差别（茶底辨识）——
    ('绿茶', '富含', '茶多酚', 'K003', '绿茶不发酵，茶多酚原样保留，含量高'),
    ('红茶', '生成', '茶黄素', 'K003', '红茶发酵过程中茶多酚氧化生成茶黄素'),
    ('红茶', '生成', '茶红素', 'K003', '红茶发酵过程中进一步氧化生成茶红素'),
    ('红茶', '降低', '茶多酚', 'K003', '发酵使茶多酚氧化，含量较绿茶下降'),
    # —— K002 绿茶水温（冲泡方法）——
    ('绿茶', '适宜水温', '75-85℃', 'K002', '细嫩绿茶高温易烫熟、出苦涩，建议 75-85℃'),
    ('绿茶', '浸泡时间', '2-3分钟', 'K002', '绿茶闷泡过久苦涩与咖啡因溶出增加'),
    # —— K004 咖啡因（冲泡方法/成分）——
    ('咖啡因', '单次限量', '200mg', 'K004', 'EFSA 意见：单次摄入建议不超过 200mg'),
    ('咖啡因', '每日限量', '400mg', 'K004', 'EFSA 意见：健康成人全天不超过 400mg'),
    ('茶', '咖啡因含量', '20-60mg/杯', 'K004', '食物成分表：一杯茶咖啡因约 20-60mg，低于咖啡'),
    # —— K020 投茶量（冲泡方法）——
    ('冲泡', '推荐投茶量', '1-1.5g/100ml', 'K020', '常规清淡泡法投茶量约 1-1.5g 每 100ml，浓茶不代表更养生'),
    # —— K016 睡前（冲泡方法/场景）——
    ('睡前', '避免', '咖啡因', 'K016', '睡前三小时避免含咖啡因茶饮，以免影响入睡'),
    # —— 配方配料（配料比较，K007-K011 published；K012 returned）——
    ('生姜红枣茶', '含配料', '生姜', 'K007', '配方卡 R001 配料表：生姜 3 片（约 5g）'),
    ('生姜红枣茶', '含配料', '红枣', 'K007', '配方卡 R001 配料表：红枣 3 颗（去核）'),
    ('桂圆枸杞茶', '含配料', '桂圆', 'K008', '配方卡 R002 配料表：桂圆肉 5 颗'),
    ('桂圆枸杞茶', '含配料', '枸杞', 'K008', '配方卡 R002 配料表：枸杞子 10 粒'),
    ('菊花决明子茶', '含配料', '菊花', 'K009', '配方卡 R003 配料表：杭白菊 5 朵'),
    ('菊花决明子茶', '含配料', '决明子', 'K009', '配方卡 R003 配料表：炒决明子 3g'),
    ('陈皮普洱', '含配料', '陈皮', 'K010', '配方卡 R004 配料表：陈皮 2g'),
    ('陈皮普洱', '含配料', '普洱', 'K010', '配方卡 R004 配料表：熟普洱 5g'),
    ('陈皮普洱', '冲泡要点', '洗茶', 'K010', '紧压茶底冲泡前先洗茶润茶'),
    ('山楂荷叶茶', '含配料', '山楂', 'K011', '配方卡 R005 配料表：干山楂 3 片'),
    ('山楂荷叶茶', '含配料', '荷叶', 'K011', '配方卡 R005 配料表：干荷叶 2g'),
    ('山药莲子芡实粥', '含配料', '粳米', 'K012', '配方卡 R006 配料表（关联词条已退回，暂停引用）'),
    ('山药莲子芡实粥', '含配料', '山药', 'K012', '配方卡 R006 配料表（关联词条已退回，暂停引用）'),
    ('山药莲子芡实粥', '含配料', '莲子', 'K012', '配方卡 R006 配料表（关联词条已退回，暂停引用）'),
    ('山药莲子芡实粥', '含配料', '芡实', 'K012', '配方卡 R006 配料表（关联词条已退回，暂停引用）'),
    ('山药莲子芡实粥', '含配料', '红枣', 'K012', '配方卡 R006 配料表（关联词条已退回，暂停引用）'),
    ('山药莲子芡实粥', '含配料', '生姜', 'K012', '配方卡 R006 配料表（关联词条已退回，暂停引用）'),
    # —— 配方冲泡参数（来自配方卡，锚定对应词条）——
    ('生姜红枣茶', '水温', '100℃', 'K007', '配方卡 R001：500ml 水，100℃'),
    ('生姜红枣茶', '浸泡时间', '10分钟', 'K007', '配方卡 R001：焖泡 10 分钟'),
    ('桂圆枸杞茶', '水温', '80℃', 'K008', '配方卡 R002：400ml 水，80℃'),
    ('桂圆枸杞茶', '浸泡时间', '5分钟', 'K008', '配方卡 R002：焖泡 5 分钟'),
    ('菊花决明子茶', '水温', '100℃', 'K009', '配方卡 R003：300ml 水，100℃'),
    ('菊花决明子茶', '浸泡时间', '5分钟', 'K009', '配方卡 R003：焖泡 5 分钟'),
    ('陈皮普洱', '水温', '100℃', 'K010', '配方卡 R004：沸水冲泡'),
    ('陈皮普洱', '浸泡时间', '1分钟', 'K010', '配方卡 R004：首泡约 1 分钟'),
    ('山楂荷叶茶', '水温', '100℃', 'K011', '配方卡 R005：沸水冲泡'),
    ('山楂荷叶茶', '浸泡时间', '8分钟', 'K011', '配方卡 R005：焖泡 8 分钟'),
    ('山药莲子芡实粥', '水温', '100℃', 'K012', '配方卡 R006（关联词条已退回，暂停引用）'),
    ('山药莲子芡实粥', '浸泡时间', '40分钟', 'K012', '配方卡 R006（关联词条已退回，暂停引用）'),
    # —— 配方适用场景 ——
    ('生姜红枣茶', '适用场景', '换季', 'K007', '配方卡 R001 场景标签：换季'),
    ('桂圆枸杞茶', '适用场景', '办公室', 'K008', '配方卡 R002 场景标签：办公室'),
    ('菊花决明子茶', '适用场景', '办公室', 'K009', '配方卡 R003 场景标签：办公室'),
    ('陈皮普洱', '适用场景', '饭后一杯', 'K010', '配方卡 R004 场景标签：饭后'),
    ('山楂荷叶茶', '适用场景', '饭后一杯', 'K011', '配方卡 R005 场景标签：饭后'),
    # —— 症状/诉求 → 对应科普词条 ——
    ('失眠', '对应科普词条', 'K022', 'K022', '失眠科普，仅症状说明，不诊断不开方'),
    ('上火', '对应科普词条', 'K023', 'K023', '上火为通俗表述，仅作饮食科普'),
    ('胃胀', '对应科普词条', 'K024', 'K024', '胃胀科普，不诊断'),
    ('气血不足', '对应科普词条', 'K027', 'K027', '气血不足为通俗表述，不诊断'),
    ('眼睛干涩', '对应科普词条', 'K028', 'K028', '眼干科普，持续不愈需就医'),
    ('消化不良', '对应科普词条', 'K029', 'K029', '消化不良科普，不诊断'),
    ('解腻', '对应科普词条', 'K030', 'K030', '解腻为饮食场景诉求'),
    ('心慌心悸', '对应科普词条', 'K031', 'K031', '心慌心悸科普，不适及时就医'),
    ('手脚发凉', '对应科普词条', 'K025', 'K025', '关联词条 K025 已退回，本关系暂停引用'),
    ('咳嗽', '对应科普词条', 'K026', 'K026', '关联词条 K026 已退回，本关系暂停引用'),
    # —— G03 来源失效反例（suspended，级联拦截演示）——
    ('失眠', '对应反例词条', 'K032', 'K032', 'G03 反例：来源链接失效、依据缺失，已暂停；不得被新结论引用、不出现在检索结果'),
]

# 场景实体名（配方场景标签别名归并）
SCENE_ALIAS = {'换季': '换季'}

def main():
    # ---------- 实体构建 + 别名合并 ----------
    name_map = {}
    entities = []
    eid = 1
    for canon, aliases, etype, note in ENTITIES:
        if canon in name_map:
            raise SystemExit('实体规范名重复: ' + canon)
        al = [a for a in aliases.split(',') if a]
        name_map[canon] = canon
        for a in al:
            if a in name_map:
                raise SystemExit('别名冲突: %s -> %s / %s' % (a, name_map[a], canon))
            name_map[a] = canon
        entities.append({
            'id': 'E%03d' % eid, 'name': canon, 'aliases': aliases,
            'type': etype, 'note': note,
        })
        eid += 1
    for rid, rname, _ in RECIPE_ENTITIES:
        if rname in name_map:
            raise SystemExit('配方名重复: ' + rname)
        name_map[rname] = rname
        entities.append({
            'id': 'E%03d' % eid, 'name': rname, 'aliases': '',
            'type': '配方', 'recipe_id': rid, 'note': '配方卡节点，对应 mock recipes.js %s' % rid,
        })
        eid += 1

    def resolve(x):
        return name_map.get(x, x)

    # ---------- 词条段：以审核记录为准 ----------
    knowledge = []
    for kid in sorted(reviews):
        rv = reviews[kid]
        ex = extract.get(kid, {})
        ev = rv['evidence']
        knowledge.append({
            'id': kid,
            'title': rv['title'],
            'category': rv['category'],
            'theme': rv['theme'],
            'status': rv['review']['status'],
            'version': rv['review']['version'],
            'conclusion': rv['conclusion'],
            'scope': rv['scope'],
            'source_ids': ev['source_ids'],
            'source': ex.get('source', ''),
            'locator': ev['source_locator'],
            'locator_status': ev['locator_status'],
            'excerpt': ev['excerpt'],
            'editor': rv['review']['editor'],
            'verifier': rv['review']['verifier'],
            'editor_at': rv['review']['editor_at'],
            'verifier_at': rv['review']['verifier_at'],
            'status_reason': rv['review'].get('return_reason', ''),
            'related_recipe_ids': ex.get('related_recipe_ids', []),
        })

    # 配方卡依据：配料/参数/场景关系的原始依据来自 recipes.js 卡片，而非词条正文摘录
    def card_evidence(kid, pred, obj):
        rid = K2R.get(kid)
        if not rid:
            return None
        c = RECIPE_CARD.get(rid)
        if not c:
            return None
        loc = '配方卡 miniprogram/mock/recipes.js %s 配料表/冲泡参数' % rid
        if pred == '含配料':
            for raw, amt in c['ingredients']:
                if resolve(raw) == obj:
                    return loc, '%s %s' % (raw, amt)
            return loc, ''
        if pred == '水温':
            return loc, '%sml 水，%s℃' % (c['water_ml'], c['water_temp'])
        if pred == '浸泡时间':
            return loc, '焖泡 %s 分钟' % c['brew_minutes']
        if pred == '适用场景':
            return loc, '场景标签：%s' % c['scene']
        if pred == '冲泡要点':
            return loc, c['tips']
        return None

    # ---------- 关系段 ----------
    relations = []
    rid = 1
    for subj, pred, obj, kid, reason in RELATIONS:
        if kid not in reviews:
            raise SystemExit('关系引用了不存在的词条: ' + kid)
        rv = reviews[kid]
        ev = rv['evidence']
        status = rv['review']['status']  # 随词条级联：published 才可引用
        canon_obj = resolve(obj)
        ce = card_evidence(kid, pred, canon_obj)
        locator = ce[0] if ce else ev['source_locator']
        excerpt = ce[1] if ce else ev['excerpt']
        relations.append({
            'id': 'REL%03d' % rid,
            'subject': resolve(subj),
            'predicate': pred,
            'object': canon_obj,
            'knowledge_id': kid,
            'source_ids': ev['source_ids'],
            'locator': locator,
            'excerpt': excerpt,
            'reason': reason,
            'status': status,
        })
        rid += 1

    # ---------- 校验 ----------
    canon_names = {e['name'] for e in entities}
    errs = []
    SUBJECT_LITERALS = {'茶', '冲泡'}  # 泛指主体，不单独建节点
    for r in relations:
        if r['subject'] not in canon_names and not re.match(r'^R\d{3}$', r['subject']) \
                and r['subject'] not in name_map and r['subject'] not in SUBJECT_LITERALS:
            errs.append('关系主体未解析到实体: %s' % r['id'])
        # 客体：实体、配方、或字面量（数字/单位/场景）均可
    if len(canon_names) != len(entities):
        errs.append('存在重复规范实体名')
    if errs:
        for e in errs:
            print('ERROR', e)
        sys.exit(1)

    data = {
        'meta': {
            'version': 'v1.0',
            'built_at': '2026-12-18',
            'note': 'D4 原型数据；实体同义合并见 aliases；关系追溯链 结论→词条→关系→原始资料；非 published 词条关联关系不可引用。',
            'entity_types': ['茶类', '工艺', '成分', '原料/配料', '冲泡参数', '场景', '症状', '诉求', '配方'],
        },
        'knowledge': knowledge,
        'entities': entities,
        'relations': relations,
    }
    json.dump(data, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

    n_pub = sum(1 for k in knowledge if k['status'] == 'published')
    print('knowledge=%d (published=%d) entities=%d relations=%d' % (
        len(knowledge), n_pub, len(entities), len(relations)))
    valid = sum(1 for r in relations if r['status'] == 'published' and r['source_ids'] and r['locator'].strip() and r['excerpt'].strip())
    print('valid relations (published + 三要素齐全) =', valid)

if __name__ == '__main__':
    main()
