# -*- coding: utf-8 -*-
"""
整改第 3 项：逐条核验 published 词条的来源定位。
- 为可在线核对的来源补上官方链接（S05/S06/S07 + 新增 S10-S13）
- 按判定结果重写 locator_status：verified / partial / missing
- 写入 verification 块，记录核验方式、已核来源、待补来源
不改动结论与正文。
"""
import json, glob, os, re

BASE = os.path.dirname(os.path.abspath(__file__))
REVIEW_DIR = os.path.dirname(BASE)
ROOT = REVIEW_DIR

ONLINE = {
    'S01': '在线核验：中国海关 https://chinacustoms.gmcmonline.com/202501/c/20657.shtml ；四川省市场监管局 https://scjgj.sc.gov.cn/scsjgj/c104538/2021/9/7/43fc0b2dbcb54f16a3056282e1abe5c7.shtml',
    'S04': '国家卫健委 2024 年第 4 号公告 https://www.nhc.gov.cn/wjw/c100175/202408/15135932f4a34553b1bd88b203282ecb.shtml',
    'S05': '原文可查（中国营养学会·中国居民膳食指南官网，准则五/六）：http://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html',
    'S06': '原文可查（EFSA 官方通俗版）：https://www.efsa.europa.eu/sites/default/files/corporate_publications/files/efsaexplainscaffeine150527.pdf ；科学意见全文：https://www.efsa.europa.eu/sites/default/files/consultation/150115.pdf',
    'S07': '原文可查（指南 PDF）：http://medi-guide.meditool.cn/guidepdf/CFE79ADA-9BE3-5B44-0ED7-77608D9BD3EA.pdf ；中华神经科杂志 2018;51(5):324-335',
    'S08': '标准号可查（GB/T 22111—2008《地理标志产品 普洱茶》），条款号待补，无权威在线全文',
    'S10': '原文可查（中华医学期刊全文数据库）：https://rs.yiigle.com/cmaid/891439',
    'S11': '原文可查（共识 PDF）：https://cdn-tap.talkmed.com/202606291557/14a408ece525960cbed42d17f6b6376f/2025/09/01/2116e89183573de46b7121115442b111f5a946ca.pdf',
    'S12': '原文可查（共识 PDF）：https://img.medsci.cn/webeditor/uploadfile/202001/20200105234752847.pdf',
    'S13': '原文可查：中华医学会科普 https://www.cma.org.cn/art/2022/7/30/art_4584_46776.html ；早搏基层诊疗指南（实践版·2019）https://seleguide.yiigle.com/uploads/guide_html/%E6%97%A9%E6%90%8F%E5%9F%BA%E5%B1%82%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%88%E5%AE%9E%E8%B7%B5%E7%89%88%C2%B72019%EF%BC%89.html',
}

# kid -> (status, verified_sources, pending_note, verified_by_source)
JUDGE = {
    'K001': ('verified', ['S01'], 'S02 纸质书页码待补，仅作参考', 'S01'),
    'K002': ('partial', [], 'S02 / S09 均为纸质书，页码待补', ''),
    'K003': ('verified', ['S01'], 'S02 纸质书页码待补', 'S01'),
    'K004': ('verified', ['S06'], 'S09 单杯含量页码待补', 'S06'),
    'K005': ('partial', [], '仅 S02 纸质书，页码待补', ''),
    'K006': ('verified', ['S04'], 'S03 药典页码待补', 'S04'),
    'K007': ('partial', [], 'S03 页码待补；配料与参数可由配方卡 R001 复核', ''),
    'K008': ('partial', [], 'S09 含糖量页码待补；配料与参数可由配方卡 R002 复核', ''),
    'K009': ('partial', [], 'S03 药典蒽醌条目页码待补', ''),
    'K010': ('partial', [], 'S01/S04 可核，S05 页码待补；茶多酚影响铁吸收另有 S12 支撑', ''),
    'K011': ('partial', [], 'S04 可核，S05 页码待补；减脂结论依据 S05 正文', ''),
    'K014': ('verified', ['S06', 'S05'], '半衰期与限量以 S06 为准，饮水口径以 S05 为准', 'S06'),
    'K015': ('verified', ['S05', 'S12'], '铁吸收机制以 S12 共识为准', 'S12'),
    'K016': ('verified', ['S06', 'S07'], '两部分均有在线原文', 'S06'),
    'K017': ('verified', ['S05'], '饮水数值以 S05 准则六为准', 'S05'),
    'K018': ('partial', [], 'EGCG 段落非膳食指南原文，S09 页码待补', ''),
    'K019': ('verified', ['S06'], '咖啡因不拮抗酒精损害以 S06 意见为准', 'S06'),
    'K020': ('partial', [], '投茶量比例出自 S02，页码待补', ''),
    'K022': ('verified', ['S07'], '定义、慢性标准、CBT-I 均见 S07 原文', 'S07'),
    'K023': ('partial', [], '概念澄清条目：不涉及疾病判断，S03/S05 不承担该表述', ''),
    'K024': ('verified', ['S10'], '餐后饱胀、上腹胀等表现见 S10 定义段', 'S10'),
    'K027': ('verified', ['S12', 'S05'], '缺铁性贫血对应关系以 S12 为准', 'S12'),
    'K028': ('verified', ['S11'], '干眼定义与诊断以 S11 为准', 'S11'),
    'K029': ('verified', ['S10'], '功能性消化不良定义与诱因以 S10 为准', 'S10'),
    'K030': ('partial', [], '概念澄清条目：不涉及疾病判断', ''),
    'K031': ('verified', ['S13'], '诱因与心律失常排查以 S13 为准', 'S13'),
    'K033': ('partial', [], 'S01 青茶＝半发酵可核；S02 工序页码待补', ''),
    'K034': ('partial', [], 'S01 后发酵定义可核；S08 条款号、S02 页码待补', ''),
    'K035': ('partial', [], 'S02 页码待补；本结论为工艺口径', ''),
    'K036': ('partial', [], 'S06/S05 可核；S09 单杯含量页码待补', ''),
}


def ensure_online(cid, text):
    """该来源已在 locator 里出现、但没写在线链接时，补一行「· 在线核验」"""
    out = text or ''
    for sid, note in ONLINE.items():
        if sid not in out:
            continue
        if ('[%s·在线核验]' % sid) in out:
            continue
        urls = re.findall(r'https?://[^\s；，]+', note)
        if urls and any(u in out for u in urls):
            continue
        out = out.rstrip() + '\n[%s·在线核验] %s' % (sid, note)
    return out


def main():
    changed = 0
    for f in sorted(glob.glob(os.path.join(REVIEW_DIR, '**', '*.json'), recursive=True)):
        d = json.load(open(f, encoding='utf-8'))
        if not isinstance(d, dict) or 'id' not in d:
            continue
        kid = d['id']
        ev = d['evidence']
        status = d['review']['status']
        if status == 'published' and kid in JUDGE:
            st, verified, note, main_src = JUDGE[kid]
            ev['source_locator'] = ensure_online(kid, ev.get('source_locator', ''))
            ev['locator_status'] = st
            ev['verification'] = {
                'checked_at': '2026-12-21',
                'by': '于江楠',
                'method': '逐条打开来源核对：结论句是否出现在所引原文/条款中',
                'status': st,
                'verified_sources': verified,
                'load_bearing_source': main_src,
                'pending_sources': note,
            }
            changed += 1
        elif status in ('pending', 'returned', 'suspended'):
            ev.setdefault('verification', {
                'checked_at': '2026-12-21',
                'by': '于江楠',
                'method': '依据不足，未通过核验',
                'status': ev.get('locator_status', 'missing'),
                'verified_sources': [],
                'load_bearing_source': '',
                'pending_sources': d['review'].get('return_reason', '') or '依据缺失',
            })
        json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print('updated published records =', changed)


if __name__ == '__main__':
    main()
