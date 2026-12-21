# -*- coding: utf-8 -*-
"""
第 5 周知识图谱构建脚本（整改版）

整改要点：
1. 关系级证据定位 —— 每条关系锚定到所属词条正文的具体段落，excerpt 直接取该段原文，
   locator 写明「K00X 正文第 N 段（来源 S..）」，不再整条关系复用词条 summary/excerpt。
2. support 分级 —— direct（原文直述）/ derived（需一步推理）/ card（配方卡字段直出）。
   验收计数只把 direct 与 card 计入"有效关系"，derived 单列。
3. 验收口径恢复原定目标：30 条已审核词条 / 50 个去重实体 / 100 条有效去重关系。
   未达标时由 graph.js 如实输出实际值与缺口，不允许回改阈值。
4. 不编造来源：证据取不到的字段直接不进关系表，缺什么在 gaps 里登记。

数据来源：miniprogram/mock/knowledge.js（先由 _dump_knowledge.js 落成 _knowledge_dump.json）
"""
import json, os, sys, io

BASE = os.path.dirname(os.path.abspath(__file__))
DUMP = os.path.join(BASE, '_knowledge_dump.json')
OUT = os.path.join(BASE, 'data.json')

TARGETS = {'knowledge': 30, 'entities': 50, 'relations': 100}

# ---------------------------------------------------------------- 实体表
# (规范名, 别名, 类型, 备注)
ENTITIES = [
    ('绿茶', ['龙井', '碧螺春'], '茶类', '不发酵，鲜爽带涩'),
    ('白茶', ['白毫银针'], '茶类', '微发酵'),
    ('黄茶', [], '茶类', '轻发酵'),
    ('青茶', ['乌龙茶'], '茶类', '半发酵，大红袍、铁观音属此类'),
    ('红茶', ['正山小种'], '茶类', '全发酵，汤色红'),
    ('黑茶', [], '茶类', '后发酵，含熟普'),
    ('大红袍', [], '茶类', '青茶名品，名字带"红"但不是红茶'),
    ('铁观音', [], '茶类', '青茶名品，不是绿茶'),
    ('普洱', ['熟普洱', '熟普', '熟茶'], '茶类', '后发酵黑茶'),
    ('生普洱', ['生普'], '茶类', '未渥堆，接近晒青绿茶'),
    ('袋泡茶', [], '茶类', '久泡咖啡因偏高'),
    ('茶多酚', [], '成分', '涩味来源，可氧化聚合'),
    ('咖啡因', [], '成分', '苦味来源，中枢兴奋剂'),
    ('茶氨酸', [], '成分', '茶中特有氨基酸，起效平缓'),
    ('氨基酸', [], '成分', '鲜味来源'),
    ('茶黄素', [], '成分', '红茶发酵产物'),
    ('茶红素', [], '成分', '红茶发酵产物'),
    ('茶褐素', [], '成分', '红茶发酵后期产物'),
    ('EGCG', [], '成分', '绿茶提取物中的儿茶素'),
    ('叶黄素', [], '成分', '菊花中成分，泡茶摄入量低'),
    ('蒽醌类', [], '成分', '决明子成分，有通便作用'),
    ('有机酸', [], '成分', '山楂成分，促胃酸分泌'),
    ('挥发油', [], '成分', '陈皮成分'),
    ('亚硝酸盐', [], '成分', '隔夜茶争议指标'),
    ('铁', [], '成分', '非血红素铁受茶多酚影响'),
    ('铁剂', [], '物品', '补铁药物，忌与茶同服'),
    ('杀青', [], '工艺', '高温灭活酶'),
    ('做青', [], '工艺', '青茶香气形成关键工序'),
    ('渥堆', [], '工艺', '熟普微生物后发酵工序'),
    ('发酵', [], '工艺', '茶多酚酶促氧化'),
    ('洗茶', ['润茶', '醒茶'], '工艺', '润开茶叶、带走浮尘'),
    ('萎凋', [], '工艺', '红茶/青茶前期工序'),
    ('揉捻', [], '工艺', '成形工序'),
    ('干燥', [], '工艺', '终止发酵、固定品质'),
    ('投茶量', [], '冲泡参数', '每杯茶叶用量'),
    ('水温', [], '冲泡参数', '影响溶出速度'),
    ('浸泡时间', [], '冲泡参数', '影响苦涩度'),
    ('茶水比', [], '冲泡参数', '每 100ml 水投茶克数'),
    ('出汤时间', [], '冲泡参数', '到点把茶汤倒出'),
    ('汤色', [], '感官指标', '茶汤颜色'),
    ('涩味', [], '感官指标', '茶多酚带来'),
    ('苦味', [], '感官指标', '咖啡因带来'),
    ('鲜味', [], '感官指标', '氨基酸带来'),
    ('香气', [], '感官指标', '做青工序形成'),
    ('药食同源目录', ['目录', '既是食品又是中药材的物质目录'], '法规', '四批共 106 种'),
    ('食品安全法', [], '法规', '第三十八条是目录的法律依据'),
    ('生姜', [], '原料/配料', '2002 首批药食同源'),
    ('红枣', ['大枣'], '原料/配料', '2002 首批药食同源'),
    ('红糖', [], '原料/配料', '糖，糖尿病人群回避'),
    ('桂圆肉', ['龙眼肉'], '原料/配料', '2002 首批，含糖 60% 以上'),
    ('枸杞子', ['枸杞'], '原料/配料', '2002 首批药食同源'),
    ('菊花', ['杭白菊'], '原料/配料', '2002 首批药食同源'),
    ('决明子', ['炒决明子'], '原料/配料', '2002 首批，含蒽醌类'),
    ('陈皮', [], '原料/配料', '目录内写作"橘皮"'),
    ('橘皮', [], '原料/配料', '即陈皮原料'),
    ('山楂', ['干山楂'], '原料/配料', '含有机酸'),
    ('荷叶', ['干荷叶'], '原料/配料', '2002 首批药食同源'),
    ('当归', [], '原料/配料', '2019 批，仅限香辛料调味'),
    ('姜黄', [], '原料/配料', '2019 批，仅限香辛料调味'),
    ('玫瑰花', ['重瓣红玫瑰'], '原料/配料', '普通食品原料，非药食同源'),
    ('桂花', [], '原料/配料', '传统食用花卉'),
    ('番泻叶', [], '原料/配料', '刺激性泻药，减肥茶常见'),
    ('生姜红枣茶', ['R001'], '茶饮', 'R001'),
    ('桂圆枸杞茶', ['R002'], '茶饮', 'R002'),
    ('菊花决明子茶', ['R003'], '茶饮', 'R003'),
    ('陈皮普洱茶', ['R004'], '茶饮', 'R004'),
    ('山楂荷叶茶', ['R005'], '茶饮', 'R005'),
    ('淡茶', [], '饮品', '低浓度茶汤'),
    ('浓茶', [], '饮品', '高浓度茶汤，咖啡因高'),
    ('隔夜茶', [], '饮品', '放置过夜的茶汤'),
    ('冷泡茶', [], '饮品', '冷水长时间浸泡'),
    ('减肥茶', [], '饮品', '多含刺激性泻药'),
    ('刮油茶', [], '饮品', '无刮脂证据'),
    ('安神茶', ['助眠茶'], '饮品', '证据不足'),
    ('降火茶', ['凉茶'], '饮品', '不能通用'),
    ('菊花茶', [], '饮品', '无直接治疗眼干作用'),
    ('咖啡', ['美式咖啡'], '饮品', '咖啡因对照物'),
    ('白水', ['白开水', '温水'], '饮品', '补水首选'),
    ('茶', ['茶汤', '茶叶'], '饮品', '泛指'),
    ('奶茶', ['含糖饮料'], '饮品', '替换对象'),
    ('酒精', ['乙醇'], '成分', '抑制剂，靠肝脏代谢'),
    ('胃黏膜', [], '身体部位', '浓茶加酒精刺激对象'),
    ('心率', [], '身体指标', '咖啡因可加快'),
    ('血糖', [], '身体指标', '茶醉与低血糖相关'),
    ('胃酸', [], '身体指标', '浓茶刺激分泌'),
    ('铁吸收率', [], '身体指标', '受茶多酚影响'),
    ('菌落总数', [], '安全指标', '隔夜茶卫生指标'),
    ('体重', [], '身体指标', '减重对象'),
    ('体脂', [], '身体指标', '减脂对象'),
    ('BMI', ['体质指数'], '身体指标', '≥24 为超重'),
    ('尿液颜色', [], '身体指标', '判断补水'),
    ('胃排空', [], '生理过程', '饭后散步帮助'),
    ('能量平衡', [], '概念', '体重管理核心'),
    ('中医', [], '概念', '传统医学语境'),
    ('上火', [], '症状', '症状集合，非单一疾病'),
    ('口腔溃疡', [], '症状', '病因多样'),
    ('咽痛', [], '症状', '多为病毒感染'),
    ('便秘', [], '症状', '与纤维、饮水、活动相关'),
    ('胃胀', [], '症状', '餐后腹胀'),
    ('消化不良', [], '症状', '宽泛主观描述'),
    ('功能性消化不良', [], '疾病', '需排除器质性疾病'),
    ('幽门螺杆菌', [], '疾病', '功能性消化不良需排查'),
    ('胃食管反流', ['反流性食管炎'], '疾病', '浓茶加重烧心'),
    ('眼干', ['眼睛干涩'], '症状', '主观感受'),
    ('干眼症', ['干眼'], '疾病', '持续眼干需排查'),
    ('干燥综合征', [], '疾病', '眼干伴口干关节痛需排查'),
    ('心慌心悸', ['心悸'], '症状', '主观感受'),
    ('早搏', [], '疾病', '需动态心电图排查'),
    ('甲亢', ['甲状腺功能亢进'], '疾病', '心悸伴手抖怕热需排查'),
    ('甲减', ['甲状腺功能减退'], '疾病', '气血不足可能对应'),
    ('缺铁性贫血', [], '疾病', '气血不足最常见对应'),
    ('失眠', [], '疾病', '有明确诊断标准'),
    ('慢性失眠', [], '疾病', '每周 3 次、持续 3 个月'),
    ('气血不足', [], '概念', '中医说法，非诊断'),
    ('解腻', [], '概念', '餐后体感'),
    ('茶醉', [], '症状', '咖啡因过量加血糖偏低'),
    ('醉酒', [], '状态', '酒精中毒表现'),
    ('急性酒精中毒', [], '疾病', '需立即送医'),
    ('久坐', [], '场景', '活动量不足'),
    ('熬夜', [], '场景', '疲劳积累'),
    ('空腹', [], '场景', '咖啡因吸收快'),
    ('睡前', [], '场景', '咖啡因影响入睡'),
    ('糖尿病', ['糖尿病人群'], '人群', '需计碳水'),
    ('孕妇', ['孕哺期女性', '哺乳期妇女'], '人群', '咖啡因上限 200mg'),
    ('儿童青少年', [], '人群', '无安全杯数证据'),
    ('健康成人', ['成年人'], '人群', '咖啡因上限 400mg'),
    ('成年男性', [], '人群', '饮水 1700ml'),
    ('成年女性', [], '人群', '饮水 1500ml'),
    ('胃敏感人群', ['胃不好的人'], '人群', '更适合高发酵茶'),
    ('咖啡因敏感人群', [], '人群', '下午三点后不饮茶'),
    ('缺铁人群', ['素食者'], '人群', '餐后一小时再饮茶'),
    ('脾虚腹泻人群', [], '人群', '不宜决明子'),
    ('认知行为治疗', ['CBT-I'], '治疗', '失眠首选'),
    ('人工泪液', [], '治疗', '眼干有效做法'),
    ('动态心电图', [], '检查', '心悸排查手段'),
    ('血常规', [], '检查', '气血不足先查'),
    ('睡眠门诊', ['神经内科'], '机构', '慢性失眠就诊科室'),
    ('消化内科', [], '机构', '消化不良就诊科室'),
    ('眼科', [], '机构', '眼干就诊科室'),
    ('心内科', [], '机构', '心悸就诊科室'),
    ('加工工艺', ['工艺', '制茶工艺'], '概念', '茶叶分类依据'),
    ('茶类', ['基础茶类'], '概念', '六大基础茶类'),
    ('酶', [], '成分', '茶叶自身酶，杀青灭活'),
    ('所有来源', [], '概念', '咖啡因总量计算口径'),
    ('冷藏', [], '场景', '低温储存方式'),
    ('香辛料调味', ['香辛料和调味品'], '概念', '2019 批限用方式'),
    ('普通食品', ['普通食品原料'], '概念', '非药食同源身份'),
    ('食用花卉', ['传统食用花卉'], '概念', '桂花的管理身份'),
    ('安全性', [], '概念', '目录考察维度'),
    ('功效', ['功能'], '概念', '目录不能证明的内容'),
    ('糖', ['添加糖', '含糖量'], '成分', '需计入总碳水'),
    ('通便', [], '生理过程', '蒽醌类的作用'),
    ('农药残留', ['农残'], '安全指标', '鲜橘皮与洗茶争议点'),
    ('疲劳信号', [], '生理过程', '咖啡因掩盖的对象'),
    ('半衰期', [], '概念', '咖啡因代谢速度指标'),
    ('非血红素铁', [], '成分', '植物性食物中的铁'),
    ('就医', ['就诊', '送医'], '动作', '指征出现时的正确选择'),
    ('侧卧位', [], '动作', '醉酒后防误吸体位'),
    ('中国成人失眠诊断与治疗指南', ['失眠指南 2017'], '法规', '失眠定义与治疗依据'),
    ('入睡潜伏期', [], '身体指标', '超过 30 分钟为异常'),
    ('夜醒', ['整夜觉醒'], '身体指标', '2 次以上为异常'),
    ('症状', ['表现'], '概念', '主观感受的集合'),
    ('压力', ['情绪紧张'], '概念', '口腔溃疡等诱因'),
    ('病毒感染', [], '疾病', '咽痛最常见原因'),
    ('高脂饮食', ['油腻饮食'], '场景', '胃排空变慢的诱因'),
    ('细嚼慢咽', [], '动作', '每餐 20 分钟以上'),
    ('饭后散步', [], '动作', '餐后 10~15 分钟'),
    ('诊断', ['确诊'], '概念', '需客观指标支撑'),
    ('隐形眼镜', [], '物品', '佩戴过久致眼干'),
    ('名称', ['品名'], '概念', '不能作为分类依据'),
    ('浮尘', ['表面浮尘'], '概念', '洗茶能带走的部分'),
    ('花草茶', ['不含咖啡因饮品'], '饮品', '睡前与敏感人群替代'),
    ('发酵度', [], '属性', '不发酵到后发酵的分级'),
    ('批次', [], '属性', '目录分四批发布'),
    ('药食同源品种', ['品种'], '概念', '目录收录的原料'),
    ('失眠频次', [], '身体指标', '每周 3 次持续 3 个月'),
    ('微生物', [], '成分', '后发酵与渥堆的参与者'),
    ('大麦茶', [], '饮品', '不含咖啡因'),
    ('薄荷', [], '原料/配料', '传统用于缓解腹胀'),
    ('鲜橘皮', [], '原料/配料', '不建议直接泡水'),
    ('受寒', ['受凉'], '场景', '生姜红枣茶的适用场景'),
    ('室温放置', ['常温放置'], '场景', '影响菌落总数'),
    ('对嘴饮用', [], '行为', '加速茶汤变质'),
    ('进食过快', [], '行为', '吞入空气致胃胀'),
    ('近距离用眼', ['长时间用眼'], '行为', '眼干主要诱因'),
    ('少食多餐', [], '动作', '消化不良调整方式'),
    ('饮食调理', [], '概念', '不等同于治疗'),
    ('现代营养学', [], '概念', '与中医语境区分'),
    ('补气血', [], '概念', '中医说法无营养学指标'),
    ('补水', ['水分补充'], '概念', '白水与淡茶的作用'),
    ('活动量', ['运动量'], '概念', '久坐的核心缺口'),
    ('睡眠', [], '生理过程', '茶不能替代'),
    ('腹泻', [], '症状', '番泻叶与脾虚人群'),
    ('肠道功能紊乱', [], '疾病', '长期用刺激性泻药的风险'),
    ('茶叶分类', [], '概念', '按工艺与品质特征划分'),
    ('营养科', [], '机构', 'BMI 超标建议就诊'),
    ('高温冲泡', [], '冲泡参数', '不破坏主要成分'),
]

import json, os, sys
from _relations import RELS

BASE = os.path.dirname(os.path.abspath(__file__))
DUMP = os.path.join(BASE, '_knowledge_dump.json')
OUT = os.path.join(BASE, 'data.json')


def load_dump():
    with open(DUMP, encoding='utf-8') as f:
        return {d['id']: d for d in json.load(f)}


def load_reviews():
    """审核记录 JSON 是结论、适用范围、出处定位的权威来源"""
    root = os.path.dirname(BASE)
    out = {}
    for dirpath, _, files in os.walk(root):
        for fn in files:
            if not fn.endswith('.json'):
                continue
            p = os.path.join(dirpath, fn)
            try:
                d = json.load(open(p, encoding='utf-8'))
            except Exception:
                continue
            if isinstance(d, dict) and d.get('id', '').startswith('K'):
                out[d['id']] = d
    return out


def main():
    kn = load_dump()
    ent, alias_map, ent_rows = {}, {}, []
    for canon, aliases, etype, note in ENTITIES:
        ent[canon] = {'id': '', 'name': canon, 'type': etype, 'aliases': aliases, 'note': note}
        for a in [canon] + aliases:
            alias_map[a] = canon

    unresolved = []
    rels, seen = [], {}
    for line in RELS.strip().split('\n'):
        line = line.strip()
        if not line:
            continue
        parts = [x.strip() for x in line.split('|')]
        if len(parts) != 7:
            raise SystemExit('字段数应为 7，实际 %d：%s' % (len(parts), line))
        s, p, o, value, kid, para, support = parts
        para = int(para)
        if kid not in kn:
            raise SystemExit('关系引用了不存在的词条 %s：%s' % (kid, line))
        paras = kn[kid]['paragraphs']
        if para < 1 or para > len(paras):
            raise SystemExit('段落越界 %s P%d（共 %d 段）：%s' % (kid, para, len(paras), line))
        for nm in (s, o):
            if nm not in alias_map:
                unresolved.append('%s（%s）' % (nm, kid))
        s_c = alias_map.get(s, s)
        o_c = alias_map.get(o, o)
        s_ok = s in alias_map
        o_ok = o in alias_map
        key = (s_c, p, o_c)
        if key in seen:
            seen[key]['evidence']['extra_sources'].append({'knowledge_id': kid, 'paragraph': para})
            continue
        rec = {
            'subject': s_c, 'predicate': p, 'object': o_c, 'value': value,
            'knowledge_id': kid,
            'support': support,
            'status': kn[kid]['status'],
            'subject_is_entity': s_ok,
            'object_is_entity': o_ok,
            'evidence': {
                'paragraph': para,
                'excerpt': paras[para - 1],
                'locator': '%s《%s》正文第 %d 段（来源 %s）' % (kid, kn[kid]['title'], para, kn[kid]['source']),
                'source_ids': kn[kid]['source_ids'],
                'extra_sources': [],
            },
        }
        seen[key] = rec
        rels.append(rec)

    if unresolved:
        print('!! 端点未登记为实体：', '；'.join(sorted(set(unresolved))))

    # ---- 词条：审核记录（结论/范围/出处）+ 真源状态交叉核对
    rv = load_reviews()
    k_rows, mismatch = [], []
    for k in kn.values():
        r = rv.get(k['id'], {})
        ev = r.get('evidence', {}) if isinstance(r.get('evidence'), dict) else {}
        rev = r.get('review', {}) if isinstance(r.get('review'), dict) else {}
        status = rev.get('status') or k['status']
        if status != k['status']:
            mismatch.append('%s 审核记录=%s 真源=%s' % (k['id'], status, k['status']))
        k_rows.append({
            'id': k['id'], 'title': k['title'], 'category': k['category'],
            'theme': r.get('theme', ''),
            'status': status,
            'conclusion': r.get('conclusion', ''),
            'scope': r.get('scope', {}),
            'source': ev.get('source') or k['source'],
            'source_ids': ev.get('source_ids') or k['source_ids'],
            'locator': ev.get('source_locator', ''),
            'locator_status': ev.get('locator_status', ''),
            'excerpt': ev.get('excerpt', ''),
            'editor': rev.get('editor', ''),
            'verifier': rev.get('verifier', ''),
            'editor_at': rev.get('editor_at', ''),
            'verifier_at': rev.get('verifier_at', ''),
            'version': rev.get('version', ''),
            'status_reason': rev.get('return_reason', ''),
            'related_recipe_ids': r.get('related_recipe_ids', []),
            'in_app_source': True,
        })
    # 只在审核记录里存在、未进入小程序真源的反例样本（K032）：保留在数据里做暂停级联用例
    for kid, r in rv.items():
        if kid in kn:
            continue
        ev = r.get('evidence', {}) if isinstance(r.get('evidence'), dict) else {}
        rev = r.get('review', {}) if isinstance(r.get('review'), dict) else {}
        k_rows.append({
            'id': kid, 'title': r.get('title', ''), 'category': r.get('category', ''),
            'theme': r.get('theme', ''), 'status': rev.get('status', ''),
            'conclusion': r.get('conclusion', ''), 'scope': r.get('scope', {}),
            'source': ev.get('source', ''), 'source_ids': ev.get('source_ids', []),
            'locator': ev.get('source_locator', ''), 'locator_status': ev.get('locator_status', ''),
            'excerpt': ev.get('excerpt', ''), 'editor': rev.get('editor', ''),
            'verifier': rev.get('verifier', ''), 'editor_at': rev.get('editor_at', ''),
            'verifier_at': rev.get('verifier_at', ''), 'version': rev.get('version', ''),
            'status_reason': rev.get('return_reason', ''), 'related_recipe_ids': [],
            'in_app_source': False,
            'note': '未进入小程序真源的反例样本，仅用于验证暂停级联',
        })
    for i, (name, e) in enumerate(ent.items(), 1):
        e['id'] = 'E%03d' % i
        ent_rows.append(e)
    for i, r in enumerate(rels, 1):
        r['id'] = 'REL%03d' % i
    for r in rels:
        r['modeled'] = r['subject_is_entity'] and r['object_is_entity']

    def cnt(pred):
        return [r for r in rels if r['support'] == pred]

    modeled = [r for r in rels if r['modeled']]
    valid = [r for r in modeled if r['support'] in ('direct', 'card')]
    pub_ids = {k['id'] for k in k_rows if k['status'] == 'published'}
    valid_pub = [r for r in valid if r['knowledge_id'] in pub_ids]
    published_kn = [k for k in k_rows if k['status'] == 'published']
    no_excerpt = [r['id'] for r in rels if not str(r['evidence']['excerpt']).strip()]
    loc_stat = {}
    for k in k_rows:
        loc_stat[k['locator_status'] or '(空)'] = loc_stat.get(k['locator_status'] or '(空)', 0) + 1
    status_stat = {}
    for k in k_rows:
        status_stat[k['status']] = status_stat.get(k['status'], 0) + 1

    meta = {
        'generated_at': '2026-12-21',
        'source_of_truth': 'miniprogram/mock/knowledge.js + miniprogram/mock/recipes.js',
        'targets': TARGETS,
        'counts': {
            'knowledge_total': len(k_rows),
            'knowledge_in_app': len([k for k in k_rows if k['in_app_source']]),
            'knowledge_published': len(published_kn),
            'entities_total': len(ent_rows),
            'relations_total': len(rels),
            'relations_direct': len(cnt('direct')),
            'relations_card': len(cnt('card')),
            'relations_derived': len(cnt('derived')),
            'relations_modeled': len(modeled),
            'relations_valid': len(valid),
            'relations_valid_published': len(valid_pub),
            'relations_unmodeled': len(rels) - len(modeled),
            'relations_without_excerpt': len(no_excerpt),
        },
        'status_counts': status_stat,
        'locator_status_counts': loc_stat,
        'gaps': [
            'G01 S02《中国茶经》、S03《中国药典》2020、S09《食物成分表》第 6 版为纸质书，页码待补',
            'G04 症状词与场景词尚未与词条建立独立关联层',
            'G07 部分别名（熟茶、乌龙茶等）待复核是否与小程序检索词一致',
            'G10 第 7 周样品包装与供应资料尚未收集',
            'G11 关系端点若未登记为实体则不计入有效关系；当前未建模 %d 条' % (len(rels) - len(modeled)),
            'G12 K032 是只存在于审核记录、未进入小程序真源的反例样本，仅用于验证暂停级联',
        ],
        'note': '有效关系＝两端均为实体节点、support=direct/card、所属词条已审核、且三元组去重后的数量。',
    }
    meta['counts']['knowledge_status_conflict'] = len(mismatch)
    meta['status_conflicts'] = mismatch
    data = {
        'meta': meta,
        'knowledge': k_rows,
        'entities': ent_rows,
        'relations': rels,
    }
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print('entities =', len(ent_rows))
    print('relations =', len(rels), '| direct', len(cnt('direct')), '| card', len(cnt('card')),
          '| derived', len(cnt('derived')))
    print('两端皆为实体 =', len(modeled), '| 有效 =', len(valid), '| 其中已审核词条 =', len(valid_pub))
    print('published knowledge =', len(published_kn))
    print('targets', TARGETS)


if __name__ == '__main__':
    main()
