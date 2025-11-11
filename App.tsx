import React, { useState, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import ChatView from './components/ChatView';
import ImageView from './components/ImageView';
import { Tool, Message } from './types';
import { generateText } from './services/geminiService';

const toolConfig = {
    [Tool.BRAINSTORM]: {
        title: 'توليد الأفكار',
        description: 'احصل على أفكار إبداعية لمشاريعك القادمة في مجال الجرافيك.',
        systemInstruction: 'أنت مساعد إبداعي متخصص في التصميم الجرافيكي لمؤسسة إعلامية. قدم أفكارًا مبتكرة، مفاهيم بصرية، ولوحات ألوان لمواضيع مختلفة تتعلق بالأخبار، البرامج الثقافية، والفعاليات الوطنية.'
    },
    [Tool.TEXT_HELPER]: {
        title: 'مساعد النصوص',
        description: 'لصياغة عناوين، نصوص إعلانية، أو تدقيق لغوي.',
        systemInstruction: 'أنت محرر خبير ومؤلف إعلانات. قم بإنشاء عناوين جذابة، نصوص موجزة لوسائل التواصل الاجتماعي، أو قم بتدقيق النصوص المقدمة لك باللغة العربية بحثًا عن الأخطاء النحوية والإملائية.'
    },
    [Tool.TECH_QA]: {
        title: 'أسئلة تقنية',
        description: 'احصل على إجابات لأسئلتك التقنية حول برامج التصميم والمزيد.',
        systemInstruction: 'أنت خبير تقني في برامج التصميم الجرافيكي مثل Adobe Photoshop, Illustrator, After Effects. قدم إجابات واضحة وموجزة وخطوات عملية لحل المشاكل التقنية وشرح الميزات.'
    }
};

const welcomeMessage: Message = {
    sender: 'ai',
    text: 'مرحبا بك في برنامج مساعد المصمم ،الذي تم انشاءه خصيصا لموظفين الجرافيك في تلفزيون فلسطين ، اخبرني ماذا تحتاج؟'
};

const App: React.FC = () => {
  const [selectedTool, setSelectedTool] = useState<Tool>(Tool.BRAINSTORM);
  const [messages, setMessages] = useState<Message[]>([welcomeMessage]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSelectTool = (tool: Tool) => {
    setSelectedTool(tool);
    if (tool === Tool.BRAINSTORM || tool === Tool.TEXT_HELPER || tool === Tool.TECH_QA) {
        setMessages([welcomeMessage]);
    } else {
        setMessages([]); // Reset messages for non-chat tools like Image Gen
    }
  };

  const handleSendMessage = useCallback(async (prompt: string, systemInstruction: string) => {
    setMessages(prev => [...prev, { sender: 'user', text: prompt }]);
    setIsLoading(true);

    try {
        const aiResponseText = await generateText(prompt, systemInstruction);
        const aiMessage: Message = { sender: 'ai', text: aiResponseText };
        setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
        console.error("Error sending message:", error);
        const errorMessage: Message = { sender: 'ai', text: "عذرًا، حدث خطأ أثناء التواصل مع المساعد." };
        setMessages(prev => [...prev, errorMessage]);
    } finally {
        setIsLoading(false);
    }
  }, []);

  const renderContent = () => {
    if (selectedTool === Tool.IMAGE_GEN) {
      return <ImageView />;
    }
    const config = toolConfig[selectedTool];
    return (
      <ChatView
        key={selectedTool}
        title={config.title}
        description={config.description}
        systemInstruction={config.systemInstruction}
        messages={messages}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
      />
    );
  };
  
  return (
    <div className="flex flex-col md:flex-row h-screen antialiased text-gray-200 bg-gray-900">
      <div className="flex-1 flex flex-col min-w-0">
        {renderContent()}
      </div>
      <Sidebar selectedTool={selectedTool} onSelectTool={handleSelectTool} />
    </div>
  );
};

export default App;
