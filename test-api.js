const { OpenAI } = require('openai');
async function main() {
    const openai = new OpenAI({
        apiKey: 'x3-yvDRbJv_czvBU-9BQsxh1',
        baseURL: 'https://api-ai.gitcode.com/v1'
    });
    try {
        const completion = await openai.chat.completions.create({
            model: 'zai-org/GLM-5',
            messages: [{ role: 'user', content: 'hello' }]
        });
        console.log(completion.choices[0].message);
    } catch (e) {
        console.error(e);
    }
}
main();
