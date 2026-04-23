const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function seed() {
  const { data: count } = await supabase.from('projects').select('id', { count: 'exact', head: true });
  if (count === 0) {
    const projects = [
      {
        title: 'Personal Portfolio Website',
        description: 'This responsive portfolio built with HTML/CSS/JS, Node backend, Supabase.',
        link: '#',
        image_url: 'https://via.placeholder.com/350x200/1a1a2e/00d4ff?text=Portfolio'
      },
      {
        title: 'Business Websites',
        description: 'Professional business websites for clients.',
        link: '#',
        image_url: 'https://via.placeholder.com/350x200/2e1a2e/cc0099?text=Business'
      },
      {
        title: 'Basic Web Development Projects',
        description: 'Various web development projects during learning phase.',
        link: '#',
        image_url: 'https://via.placeholder.com/350x200/2e2a1a/99cc00?text=WebDev'
      }
    ];
    await supabase.from('projects').insert(projects);
    console.log('✅ Seeded default projects');
  }
}

seed().catch(console.error);
