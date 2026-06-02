from openai import OpenAI
from typing import List, Dict, Any
import json
from ..config import settings


class StyleAnalyzer:
    def __init__(self):
        self.client = OpenAI(api_key=settings.OPENAI_API_KEY)

    def analyze_style(
        self,
        consultant_transcript: str,
        client_transcript: str,
        client_info: Dict[str, Any] = None
    ) -> Dict[str, Any]:
        full_context = f"""
        形象顾问发言:
        {consultant_transcript}

        客户发言:
        {client_transcript}

        客户基本信息:
        {json.dumps(client_info, ensure_ascii=False, indent=2) if client_info else '无'}
        """

        analysis_prompt = """
        你是一位专业的个人形象顾问。根据以上咨询对话内容，请分析客户的个人风格需求并生成详细的风格诊断报告。

        请按照以下结构输出JSON格式的分析结果：

        {
            "color_season": "色彩季型（春季型/夏季型/秋季型/冬季型）",
            "color_analysis": "详细的色彩分析，包括肤色、发色、眼色与色彩季型的匹配说明",
            "body_type_analysis": "体型分析及适合的版型建议",
            "style_archetype": "风格 archetype（如：优雅型、自然型、戏剧型、浪漫型、古典型、前卫型等）",
            "style_recommendations": "详细的风格建议，包括服装、配饰、发型、妆容等方面",
            "occasion_guidance": {
                "work": "职场穿搭建议",
                "casual": "休闲穿搭建议",
                "formal": "正式场合穿搭建议",
                "social": "社交场合穿搭建议"
            },
            "shopping_list": [
                {
                    "category": "品类",
                    "item": "具体单品",
                    "color": "建议颜色",
                    "style": "款式描述",
                    "priority": "优先级（高/中/低）",
                    "reason": "推荐理由"
                }
            ],
            "wardrobe_essentials": ["必备单品列表"],
            "accessory_recommendations": ["配饰推荐"],
            "avoid_items": ["应避免的单品"]
        }

        请确保分析专业、具体、可操作。
        """

        response = self.client.chat.completions.create(
            model="gpt-4-turbo-preview",
            messages=[
                {"role": "system", "content": "你是一位资深的个人形象设计顾问，擅长色彩分析、体型诊断和风格定位。"},
                {"role": "user", "content": full_context + analysis_prompt}
            ],
            temperature=0.7,
            response_format={"type": "json_object"}
        )

        try:
            analysis_result = json.loads(response.choices[0].message.content)
        except json.JSONDecodeError:
            analysis_result = self._parse_fallback(response.choices[0].message.content)

        return analysis_result

    def generate_summary_markdown(
        self,
        analysis_result: Dict[str, Any],
        client_name: str
    ) -> str:
        color_season = analysis_result.get("color_season", "")
        color_emoji = self._get_color_emoji(color_season)

        shopping_list_md = self._generate_shopping_list_md(analysis_result.get("shopping_list", []))
        occasion_md = self._generate_occasion_md(analysis_result.get("occasion_guidance", {}))

        markdown = f"""# 🌟 个人风格诊断报告

**客户姓名**: {client_name}
**诊断日期**: {self._get_current_date()}
**色彩季型**: {color_emoji} {color_season}

---

## 🎨 色彩分析

{analysis_result.get('color_analysis', '暂无详细分析')}

### 推荐色板

{self._generate_color_palette_md(color_season)}

---

## 👤 体型分析

{analysis_result.get('body_type_analysis', '暂无详细分析')}

---

## ✨ 风格定位

**风格 Archetype**: {analysis_result.get('style_archetype', '待确定')}

{analysis_result.get('style_recommendations', '暂无详细建议')}

---

## 📅 场合穿搭指南

{occasion_md}

---

## 🛒 购物清单

{shopping_list_md}

---

## 👗 衣橱必备

{self._generate_list_md(analysis_result.get('wardrobe_essentials', []))}

---

## 💎 配饰推荐

{self._generate_list_md(analysis_result.get('accessory_recommendations', []))}

---

## ⚠️ 避免单品

{self._generate_list_md(analysis_result.get('avoid_items', []))}

---

*本报告由AI形象顾问系统生成，仅供参考。建议结合专业顾问的面对面咨询获得更精准的建议。*
"""

        return markdown

    def _get_color_emoji(self, color_season: str) -> str:
        emoji_map = {
            "春季型": "🌸",
            "夏季型": "🌊",
            "秋季型": "🍂",
            "冬季型": "❄️"
        }
        return emoji_map.get(color_season, "🌈")

    def _generate_color_palette_md(self, color_season: str) -> str:
        palettes = {
            "春季型": [
                ("温暖象牙白", "#FFFFF0"),
                ("蜜桃粉", "#FFDAB9"),
                ("杏黄色", "#FFE4B5"),
                ("嫩绿色", "#90EE90"),
                ("天空蓝", "#87CEEB"),
                ("珊瑚红", "#FF7F50")
            ],
            "夏季型": [
                ("玫瑰粉", "#FFB6C1"),
                ("薰衣草紫", "#E6E6FA"),
                ("雾霾蓝", "#B0C4DE"),
                ("鼠尾草绿", "#9DC183"),
                ("灰褐色", "#D2B48C"),
                ("酒红色", "#8B0000")
            ],
            "秋季型": [
                ("奶油白", "#FFFDD0"),
                ("南瓜橙", "#FF7518"),
                ("芥末黄", "#FFDB58"),
                ("森林绿", "#228B22"),
                ("铁锈红", "#B7410E"),
                ("深棕色", "#3D2B1F")
            ],
            "冬季型": [
                ("纯白", "#FFFFFF"),
                ("正红", "#FF0000"),
                ("宝蓝", "#0000FF"),
                ("翠绿", "#50C878"),
                ("黑色", "#000000"),
                ("银灰色", "#C0C0C0")
            ]
        }

        colors = palettes.get(color_season, palettes["春季型"])

        palette_md = "| 颜色名称 | 色卡 |\n|---------|------|\n"
        for name, hex_code in colors:
            palette_md += f"| {name} | ![{hex_code}](https://via.placeholder.com/40/{hex_code.lstrip('#')}/FFFFFF?text=+) |\n"

        return palette_md

    def _generate_shopping_list_md(self, shopping_list: List[Dict[str, Any]]) -> str:
        if not shopping_list:
            return "暂无推荐"

        md = "| 优先级 | 品类 | 单品 | 颜色 | 款式 | 理由 |\n|-------|------|------|------|------|------|\n"
        for item in shopping_list:
            priority = item.get("priority", "中")
            priority_emoji = "🔴" if priority == "高" else "🟡" if priority == "中" else "🟢"
            md += f"| {priority_emoji} {priority} | {item.get('category', '')} | {item.get('item', '')} | {item.get('color', '')} | {item.get('style', '')} | {item.get('reason', '')} |\n"

        return md

    def _generate_occasion_md(self, occasions: Dict[str, str]) -> str:
        if not occasions:
            return "暂无建议"

        md = ""
        occasion_labels = {
            "work": "💼 职场",
            "casual": "👕 休闲",
            "formal": "👔 正式",
            "social": "🎉 社交"
        }

        for key, value in occasions.items():
            if value:
                md += f"### {occasion_labels.get(key, key)}\n\n{value}\n\n"

        return md

    def _generate_list_md(self, items: List[str]) -> str:
        if not items:
            return "暂无推荐"

        return "\n".join([f"- {item}" for item in items])

    def _get_current_date(self) -> str:
        from datetime import datetime
        return datetime.now().strftime("%Y年%m月%d日")

    def _parse_fallback(self, text: str) -> Dict[str, Any]:
        return {
            "color_season": "待确定",
            "color_analysis": text,
            "body_type_analysis": "需要进一步分析",
            "style_archetype": "待确定",
            "style_recommendations": text,
            "occasion_guidance": {},
            "shopping_list": [],
            "wardrobe_essentials": [],
            "accessory_recommendations": [],
            "avoid_items": []
        }


style_analyzer = StyleAnalyzer()
