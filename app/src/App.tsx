import { Layout } from "./components/Layout";
import { useRoute } from "./lib/router";
import { MarketPage } from "./pages/MarketPage";
import { MyPartsPage } from "./pages/MyPartsPage";
import { NewPartPage } from "./pages/NewPartPage";
import { PartDetailPage } from "./pages/PartDetailPage";

export default function App() {
  const route = useRoute();

  return (
    <Layout route={route}>
      {route.name === "new" ? (
        <NewPartPage />
      ) : route.name === "part" ? (
        <PartDetailPage key={route.address} address={route.address} />
      ) : route.name === "market" ? (
        <MarketPage />
      ) : (
        <MyPartsPage />
      )}
    </Layout>
  );
}
