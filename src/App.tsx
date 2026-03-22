import { useState, useEffect } from 'react';
import bridge from '@vkontakte/vk-bridge';
import { 
  ConfigProvider, AppRoot, SplitLayout, SplitCol, 
  View, Panel, PanelHeader, Button, Div, Text, Card, Input
} from '@vkontakte/vkui';
import '@vkontakte/vkui/dist/vkui.css';

const THEMES = [
  { emoji: '🐱', name: 'Чей кот милее?' },
  { emoji: '🏃', name: 'Кто лучше танцует?' },
  { emoji: '🍳', name: 'Чей завтрак красивее?' },
  { emoji: '🎮', name: 'Кто круче играет?' },
  { emoji: '🤪', name: 'Кто смешнее?' },
];

function App() {
  const [view, setView] = useState<'home' | 'select' | 'vote' | 'result'>('home');
  const [theme, setTheme] = useState<typeof THEMES[0] | null>(null);
  const [option1, setOption1] = useState('Вариант А');
  const [option2, setOption2] = useState('Вариант Б');
  const [votes1, setVotes1] = useState(0);
  const [votes2, setVotes2] = useState(0);
  const [userVoted, setUserVoted] = useState<1|2|null>(null);
  const [scheme, setScheme] = useState<'light'|'dark'>('light');

  useEffect(() => {
    bridge.send('VKWebAppInit');
    bridge.subscribe((e) => {
      if (e.detail.type === 'VKWebAppUpdateConfig') {
        const s = e.detail.data?.scheme;
        setScheme(s === 'space_gray' || s === 'vkcom_dark' ? 'dark' : 'light');
      }
    });
  }, []);

  const handleStart = () => {
    setVotes1(Math.floor(Math.random() * 50) + 10);
    setVotes2(Math.floor(Math.random() * 50) + 10);
    setUserVoted(null);
    setView('vote');
  };

  const handleVote = (option: 1 | 2) => {
    if (option === 1) setVotes1(v => v + 1);
    else setVotes2(v => v + 1);
    setUserVoted(option);
    setTimeout(() => setView('result'), 500);
  };

  const handleShare = async () => {
    const total = votes1 + votes2;
    const p1 = Math.round((votes1 / total) * 100);
    const p2 = 100 - p1;
    const text = `⚡ Голосование: ${theme?.name}\n${option1}: ${p1}% vs ${option2}: ${p2}%\nГолосуй: https://vk.com/app...`;
    try {
      await bridge.send('VKWebAppShowWallPostBox', { message: text });
    } catch {}
  };

  return (
    <ConfigProvider colorScheme={scheme}>
      <AppRoot>
        <SplitLayout>
          <SplitCol>
            <View activePanel={view}>
              <Panel id="home">
                <PanelHeader>Сравнилка</PanelHeader>
                <Div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <Text style={{ fontSize: '64px', display: 'block', marginBottom: '20px' }}>⚡</Text>
                  <Text style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>Сравнилка</Text>
                  <Text style={{ color: '#666', marginBottom: '24px' }}>Брось вызов другу!</Text>
                  <Button size="l" onClick={() => setView('select')}>Создать голосование</Button>
                </Div>
              </Panel>

              <Panel id="select">
                <PanelHeader >Выбери тему</PanelHeader>
                <Div style={{ padding: '16px' }}>
                  {THEMES.map(t => (
                    <Card 
                      key={t.name} 
                      style={{ padding: '16px', marginBottom: '12px', cursor: 'pointer' }}
                      onClick={() => { setTheme(t); handleStart(); }}
                    >
                      <Text style={{ fontSize: '24px', marginRight: '12px' }}>{t.emoji}</Text>
                      <Text>{t.name}</Text>
                    </Card>
                  ))}
                  <Div style={{ marginTop: '16px' }}>
                    <Input 
                      placeholder="Вариант А" 
                      value={option1} 
                      onChange={(e) => setOption1(e.target.value)}
                      style={{ marginBottom: '8px' }}
                    />
                    <Input 
                      placeholder="Вариант Б" 
                      value={option2} 
                      onChange={(e) => setOption2(e.target.value)}
                    />
                  </Div>
                </Div>
              </Panel>

              <Panel id="vote">
                <PanelHeader>{theme?.name}</PanelHeader>
                <Div style={{ padding: '20px' }}>
                  <Card 
                    style={{ padding: '24px', marginBottom: '16px', cursor: userVoted ? 'default' : 'pointer' }}
                    onClick={() => !userVoted && handleVote(1)}
                  >
                    <Text style={{ fontSize: '32px', display: 'block', textAlign: 'center', marginBottom: '8px' }}>1️⃣</Text>
                    <Text style={{ fontSize: '18px', fontWeight: 'bold', display: 'block', textAlign: 'center' }}>{option1}</Text>
                    <Text style={{ fontSize: '24px', fontWeight: 'bold', display: 'block', textAlign: 'center', color: '#5181B8', marginTop: '8px' }}>{votes1}</Text>
                  </Card>
                  
                  <Text style={{ textAlign: 'center', display: 'block', margin: '16px 0', color: '#999' }}>VS</Text>
                  
                  <Card 
                    style={{ padding: '24px', cursor: userVoted ? 'default' : 'pointer' }}
                    onClick={() => !userVoted && handleVote(2)}
                  >
                    <Text style={{ fontSize: '32px', display: 'block', textAlign: 'center', marginBottom: '8px' }}>2️⃣</Text>
                    <Text style={{ fontSize: '18px', fontWeight: 'bold', display: 'block', textAlign: 'center' }}>{option2}</Text>
                    <Text style={{ fontSize: '24px', fontWeight: 'bold', display: 'block', textAlign: 'center', color: '#5181B8', marginTop: '8px' }}>{votes2}</Text>
                  </Card>
                </Div>
              </Panel>

              <Panel id="result">
                <PanelHeader>Результат</PanelHeader>
                <Div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  {votes1 > votes2 ? (
                    <>🎉 <Text style={{ fontSize: '20px', fontWeight: 'bold' }}>{option1} побеждает!</Text></>
                  ) : votes2 > votes1 ? (
                    <>🎉 <Text style={{ fontSize: '20px', fontWeight: 'bold' }}>{option2} побеждает!</Text></>
                  ) : (
                    <>🤝 <Text style={{ fontSize: '20px', fontWeight: 'bold' }}>Ничья!</Text></>
                  )}
                  <br /><br />
                  <Text>{option1}: {votes1} | {option2}: {votes2}</Text>
                  <br /><br />
                  <Button size="l" onClick={handleShare} style={{ marginBottom: '12px' }}>Поделиться</Button>
                  <br />
                  <Button onClick={() => setView('home')}>Новое голосование</Button>
                </Div>
              </Panel>
            </View>
          </SplitCol>
        </SplitLayout>
      </AppRoot>
    </ConfigProvider>
  );
}

export default App;
