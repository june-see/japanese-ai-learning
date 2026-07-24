# 日语复习室（Vercel 多页面版）

## 页面
- `index.html` 首页
- `kana.html` 五十音：平假名、片假名、声音、0–5 个不重复例词
- `vocabulary.html` 主题词汇
- `grammar.html` 基础语法
- `greetings.html` 问候与常用例句
- `practice.html` AI 场景练习

## 部署
1. 将整个文件夹上传至 GitHub。
2. 在 Vercel 导入仓库。
3. Framework Preset 选择 Other。
4. 不需要 Build Command。
5. 如需 AI 生成功能，在 Environment Variables 添加 `OPENAI_API_KEY`。

没有 API Key 时，AI 页面会显示内置示范，其余功能不受影响。
