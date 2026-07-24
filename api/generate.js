const topicDetails = {
  "旅游出行": "机场、车站、问路、酒店、景点购票或旅游日记",
  "吃喝购物": "餐厅、便利店、咖啡店、超市、付款或购买纪念品",
  "日常交流": "自我介绍、打招呼、称赞、邀请、拒绝或朋友聊天",
  "生活与求助": "医院、药店、遗失物品、电话沟通或请求帮助",
  "日本探索": "日本城市、地方文化、天气、季节、美食、节日或景点"
};

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: "OPENAI_API_KEY is not configured" });

  const { topic = "旅游出行", level = "N5" } = req.body || {};
  const isReading = level === "N3";
  const schemaInstruction = isReading
    ? `返回3到4段连贯的N3日语阅读。内容应与日本文化或旅行有关，不要写成对话。`
    : `返回${level === "N5" ? "5到8" : "8到12"}句自然场景对话。`;

  const prompt = `你是一位日语老师。为中文母语学习者生成一份${level}练习。
主题：${topic}。可涵盖：${topicDetails[topic] || topic}。
${schemaInstruction}
要求：
1. 所有含汉字的日语必须使用HTML ruby标记，例如 <ruby>駅<rt>えき</rt></ruby>。
2. 每句或每段同时提供纯日语 speak 文本，不能包含HTML，供语音朗读。
3. 提供自然、简洁的中文翻译。
4. 提供3到6个重点词汇或语法，格式为“日语（读音）：中文解释”。
5. 只输出符合以下结构的JSON，不要使用Markdown代码块。
${isReading ? `{"title":"标题","scene":"具体场景","paragraphs":[{"japanese":"含ruby的日语","speak":"纯日语","chinese":"中文"}],"words":["词汇"]}` : `{"title":"标题","scene":"具体场景","lines":[{"japanese":"含ruby的日语","speak":"纯日语","chinese":"中文"}],"words":["词汇"]}`}`;

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5.6-luna",
        input: prompt
      })
    });

    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || "OpenAI request failed" });

    const text = data.output_text || data.output?.flatMap(item => item.content || []).find(item => item.type === "output_text")?.text;
    if (!text) return res.status(502).json({ error: "Empty AI response" });

    const cleaned = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    return res.status(200).json(JSON.parse(cleaned));
  } catch (error) {
    return res.status(500).json({ error: error.message || "Generation failed" });
  }
}
