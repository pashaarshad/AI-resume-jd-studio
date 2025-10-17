import ChatInterface from '@/components/ChatInterface';
import Header from '@/components/Header';

export default function ChatbotPage() {
  return (
    <>
      <Header />
      <main className="flex-1 flex flex-col items-center p-4">
        <ChatInterface />
      </main>
    </>
  );
}
