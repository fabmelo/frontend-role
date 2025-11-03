import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { useNavigate } from 'react-router-dom'

export default function Home() {
  const navigate = useNavigate()

  return (
    <section className="min-h-screen w-full p-6">
      <Card>
        <div className="flex items-center gap-3 mb-4">
          <h1 className="page-title">Rôles Disponíveis</h1>
          <Badge variant="brand">Beta</Badge>
        </div>
        <p className="text-gray-700">
          Explore passeios, filtre por estado e cidade, e participe dos próximos rôles.
        </p>
        <div className="mt-4">
          <Button variant="primary" onClick={() => navigate('/roles')}>
            Ver Rôles
          </Button>
        </div>
      </Card>
    </section>
  )
}