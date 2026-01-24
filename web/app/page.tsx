import Link from 'next/link'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import CpaHero from '@/components/hero/CpaHero'

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <CpaHero />

        {/* Tools Section */}
        <section style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '48px 24px',
        }}>
          <h2 style={{
            fontSize: '28px',
            fontWeight: 700,
            textAlign: 'center',
            marginBottom: '32px',
            color: '#1e293b',
          }}>
            数学工具
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
          }}>
            <Link href="/calculator" style={{
              display: 'block',
              padding: '24px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '16px',
              textDecoration: 'none',
              color: '#fff',
              boxShadow: '0 4px 20px rgba(102, 126, 234, 0.3)',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}>
              <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>
                📈 高级函数图形计算器
              </h3>
              <p style={{ fontSize: '14px', opacity: 0.9 }}>
                支持函数绘图、方程求解等高级数学功能
              </p>
            </Link>

            <Link href="/tools/super-cal" style={{
              display: 'block',
              padding: '24px',
              background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
              borderRadius: '16px',
              textDecoration: 'none',
              color: '#fff',
              boxShadow: '0 4px 20px rgba(34, 197, 94, 0.3)',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}>
              <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>
                🔢 超级科学计算器
              </h3>
              <p style={{ fontSize: '14px', opacity: 0.9 }}>
                40+ 数学函数：三角函数、双曲函数、组合数学等
              </p>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
