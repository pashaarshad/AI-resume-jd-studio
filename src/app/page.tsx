import Header from '@/components/Header';
import ResumeEditor from '@/components/ResumeEditor';

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1 flex flex-col items-center justify-start p-4 sm:p-6 lg:p-8">
        <ResumeEditor />
      </main>
    </>
  );
}
