import {Trophy} from 'lucide-react'
import {assetUrl} from './data'

const winners = [
  {name:'Gunash Shahverdiyeva', competition:'Qızılı notlar', country:'Azərbaycan', city:'Bakı', portrait:2},
  {name:'Aydan Valiyeva', competition:'Bahar melodiyaları', country:'Türkiyə', city:'İzmir', portrait:4},
  {name:'Elgun Zalzada', competition:'Gənc virtuozlar', country:'Gürcüstan', city:'Tbilisi', portrait:1},
  {name:'Fidan Asgarova', competition:'Dunayın səsləri', country:'Avstriya', city:'Vyana', portrait:6},
  {name:'Hamid Hasanli', competition:'Səkkiz nota', country:'Çexiya', city:'Praqa', portrait:3},
  {name:'Matin Gojayev', competition:'Şimal ritmləri', country:'Finlandiya', city:'Helsinki', portrait:5},
  {name:'Murvat Mahmudov', competition:'Səhnənin ulduzları', country:'Macarıstan', city:'Budapeşt', portrait:7},
  {name:'Nazim Abdullayev', competition:'Musiqi körpüsü', country:'Polşa', city:'Krakov', portrait:9},
  {name:'Nurana Abdullayeva', competition:'Aralıq dənizi harmoniyası', country:'İtaliya', city:'Florensiya', portrait:8},
  {name:'Ragsana Azizova', competition:'Kiçik bəstəkarlar', country:'Fransa', city:'Lion', portrait:10},
  {name:'Reyhane Salimova', competition:'Ay işığında melodiya', country:'İspaniya', city:'Valensiya', portrait:11},
]

export function Results() {
  return <>
    <section className="results-stage" aria-labelledby="results-title" style={{backgroundImage:
      `linear-gradient(90deg,#22142fea 0%,#22142fb5 54%,#22142f35 100%),url("${assetUrl('/assets/about-stage.webp')}")`}}>
      <div className="eyebrow"><Trophy size={17}/> MÜSABİQƏ NƏTİCƏLƏRİ</div>
      <h2 id="results-title">Şagirdlərimiz səhnədə</h2>
      <p>Şagirdlərimiz yerli və beynəlxalq musiqi müsabiqələrində iştirak edirlər. 2026-cı ildə 10 şagirdimiz birinci yeri tutub.</p>
      <dl className="results-stats">
        <div><dd>30+</dd><dt>Beynəlxalq müsabiqələrdə iştirak edən şagird</dt></div>
        <div><dd>200+</dd><dt>Yerli müsabiqələrdə iştirak edən şagird</dt></div>
        <div><dd>10</dd><dt>2026-cı ildə birinci yeri tutan şagird</dt></div>
      </dl>
    </section>
    <section className="section" aria-labelledby="winners-title">
      <h2 id="winners-title">Şagird profilləri</h2>
      <p className="winners-intro">Bu bölmədəki müsabiqələr, məkanlar və portretlər saytın nümayişi üçün hazırlanmış nümunələrdir.</p>
      <div className="winner-grid">{winners.map(winner => <article className="winner-card" key={winner.portrait}>
        <div className="winner-art"><img src={assetUrl('/assets/winner-' + winner.portrait + '.webp')} alt="" loading="lazy"/><span>Nümunə profil</span></div>
        <div className="winner-info">
          <h3>{winner.name}</h3>
          <dl>
            <div><dt>Müsabiqə</dt><dd>{winner.competition}</dd></div>
            <div><dt>Ölkə</dt><dd>{winner.country}</dd></div>
            <div><dt>Şəhər</dt><dd>{winner.city}</dd></div>
          </dl>
        </div>
      </article>)}</div>
    </section>
  </>
}
