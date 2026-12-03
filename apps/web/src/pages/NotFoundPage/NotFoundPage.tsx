import { Link } from 'react-router-dom'
import './NotFoundPage.css'

export default function NotFoundPage() {
  return (
    <div className="content-page not-found-page">
      <h1>Страница не найдена</h1>
      <p>Указанный адрес не относится к страницам проекта.</p>
      <Link to="/">На главную</Link>
    </div>
  )
}
