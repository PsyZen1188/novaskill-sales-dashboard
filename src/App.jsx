import Header from './components/Header.jsx';
import Block1 from './components/Block1.jsx';
import Block2 from './components/Block2.jsx';
import Block3 from './components/Block3.jsx';
import Block4 from './components/Block4.jsx';
import Block5 from './components/Block5.jsx';
import Block6 from './components/Block6.jsx';
import Footer from './components/Footer.jsx';

/**
 * Дерево компонентов повторяет сюжетную нить отчёта (раздел 7.1 ТЗ):
 * шапка → вывод → поток → воронка → аутсорс → калькулятор → рекомендация.
 * Состояние минимальное и живёт внутри блоков (период, ветка, ползунок).
 */
export default function App() {
  return (
    <>
      <Header />
      <main>
        <Block1 />
        <Block2 />
        <Block3 />
        <Block4 />
        <Block5 />
        <Block6 />
      </main>
      <Footer />
    </>
  );
}