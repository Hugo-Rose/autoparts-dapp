import { Layout } from "./components/Layout";
import { StatusPanel } from "./components/StatusPanel";
import { useRoute } from "./lib/router";

export default function App() {
  const route = useRoute();

  return (
    <Layout route={route}>
      <StatusPanel />
      <section className="card">
        <h2>{route.name === "new" ? "Nouvelle pièce" : route.name === "part" ? "Pièce" : "Mes pièces"}</h2>
        <p className="muted">Écran livré avec la tâche A13.</p>
      </section>
    </Layout>
  );
}
