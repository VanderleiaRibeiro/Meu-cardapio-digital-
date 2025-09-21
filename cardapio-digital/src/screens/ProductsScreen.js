import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Button,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SearchBar } from "react-native-elements";
import ProductCard from "../components/ProductCard";
import { useProducts } from "../hooks/useProducts";

export default function ProductsScreen() {
  const { items, loading, error, reload } = useProducts();
  const [search, setSearch] = useState("");

  // Lista filtrada: pesquisa por ID ou por nome, fica mais facil para o usuário
  // useMemo para evitar recalcular a lista em toda renderização
  // (só recalcula quando items ou search mudam)
  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return items;

    // Se a pesquisa for número, busca por ID, exato match (apenas números).
    if (/^\d+$/.test(query)) {
      return items.filter((p) => String(p.id) === query);
    }

    // Caso contrário, busca por nome (contém, case insensitive), ex: "co" encontra "Coca-Cola"
    return items.filter((p) => p.name.toLowerCase().includes(query));
  }, [items, search]);

  // Carregamento inicial
  if (loading && items.length === 0) {
    return (
      <SafeAreaView style={styles.containerCenter}>
        <ActivityIndicator size="large" />
        <Text style={styles.infoText}>Carregando produtos...</Text>
      </SafeAreaView>
    );
  }

  // Erro inicial (sem dados)
  if (error && items.length === 0) {
    return (
      <SafeAreaView style={styles.containerCenter}>
        <Text style={[styles.infoText, { color: "red", textAlign: "center" }]}>
          {error}
        </Text>

        <View style={{ height: 12 }} />
        <Button title="Tentar novamente" onPress={reload} />

        <View style={{ height: 12 }} />
        <Text style={styles.hint}>
          Verifique o API_URL em{" "}
          <Text style={styles.code}>src/data/config.js</Text> e teste a rota{" "}
          <Text style={styles.code}>/products</Text> no navegador do
          emulador/celular.
        </Text>
      </SafeAreaView>
    );
  }

  // Lista de produtos
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Produtos</Text>
        <Button title="Recarregar" onPress={reload} />
      </View>

      {/* Campo de busca */}
      <SearchBar
        placeholder="Pesquisar por nome ou ID..."
        onChangeText={setSearch}
        value={search}
        lightTheme
        round
        containerStyle={styles.searchContainer}
        inputContainerStyle={styles.searchInput}
      />

      {/* Se houver erro durante um refresh, mas já temos dados, mostra um aviso */}
      {!!error && items.length > 0 && (
        <View style={styles.bannerError}>
          <Text style={styles.bannerErrorText}>{error}</Text>
        </View>
      )}

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <ProductCard product={item} />}
        contentContainerStyle={
          filteredItems.length === 0 ? styles.listEmpty : styles.list
        }
        ListEmptyComponent={
          <View style={{ alignItems: "center", padding: 24 }}>
            <Text>Nenhum produto encontrado.</Text>
          </View>
        }
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={reload} />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  containerCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: "#f7f7f7",
  },
  container: {
    flex: 1,
    backgroundColor: "#f7f7f7",
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { fontSize: 20, fontWeight: "700" },
  searchContainer: {
    backgroundColor: "transparent",
    borderTopWidth: 0,
    borderBottomWidth: 0,
    paddingHorizontal: 8,
    marginBottom: 4,
  },
  searchInput: {
    backgroundColor: "#fff",
    borderRadius: 12,
  },
  list: { paddingBottom: 16 },
  listEmpty: { flexGrow: 1, justifyContent: "center" },
  infoText: { marginTop: 10, fontSize: 14 },
  hint: { fontSize: 12, color: "#555", textAlign: "center" },
  code: { fontFamily: "monospace" },
  bannerError: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 8,
    backgroundColor: "#ffe6e6",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ffcccc",
  },
  bannerErrorText: { color: "#b30000", fontSize: 12 },
});
