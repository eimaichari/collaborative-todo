const express = require('express');
const cors = require('cors');
const OpenAI = require('openai'); // Ensure this is the correct import
require('dotenv').config();

const app = express();


app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST'],
  credentials: true,
}));

app.use(express.json());

// Initialize OpenAI client directly
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post('/generate-suggestions', async (req, res) => {
  const { experience, skills } = req.body;

  if (!experience || !skills) {
    console.error('Missing experience or skills in request body');
    return res.status(400).json({ error: 'Missing experience or skills' });
  }

  try {
    console.log('Request received:', { experience, skills });

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo', // or 'gpt-4' if available
      messages: [
        {
          role: 'user',
          content: `Optimize this resume section:
          Experience: ${experience}.
          Skills: ${skills}.
          Suggest 3 improved bullet points in a professional tone.
          Return only the bullet points as plain text, one per line.`,
        },
      ],
      max_tokens: 150,
    });

    const suggestions = completion.choices[0].message.content;
    console.log('OpenAI response:', suggestions);
    res.json({ suggestions });
  } catch (error) {
    console.error('OpenAI API error:', error.response ? error.response.data : error.message);
    res.status(500).json({ error: 'Failed to generate suggestions. Please check your API key and network connection.' });
  }
});

app.get('/ping-openai', async (req, res) => {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo', // or 'gpt-4' if available
      messages: [{ role: 'user', content: 'Say hello in one sentence' }],
    });
    const message = completion.choices[0].message.content;
    res.send(`Successfully pinged OpenAI: ${message}`);
  } catch (error) {
    console.error('Ping test error:', error);
    res.status(500).send(`Failed to ping OpenAI: ${error.message}`);
  }
});


// http server
app.get('/', (req, res) => {
  res.send('I am live');
});

const PORT = 5002;
console.log('Starting server...');
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Handle server shutdown
const shutdown = (signal) => {
  console.log(`Received ${signal}. Closing server...`);
  app.close(() => {
    console.log('Server closed.');
    process.exit(0); // Exit the process
  });
};

// Listen for termination signals
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
