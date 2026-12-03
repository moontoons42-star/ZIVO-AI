import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator, FlatList, KeyboardAvoidingView, Platform,
  SafeAreaView, StatusBar, StyleSheet, Text, TextInput,
  TouchableOpacity, View
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const DEFAULT_API = "";

export default function App() {
  const [apiBase, setApiBase] = useState(DEFAULT_API);
  const [draftUrl, setDraftUrl] = useState("");
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello! I’m ZIVO AI. Connect your ZIVO backend in Settings to start chatting." }
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    AsyncStorage.getItem("zivo_api_base").then((value) => {
      if (value) { setApiBase(value); setDraftUrl(value); }
    }).catch(() => {});
  }, []);

  async function saveBackend() {
    const value = draftUrl.trim().replace(/\/$/, "");
    setApiBase(value);
    await AsyncStorage.setItem("zivo_api_base", value);
    setSettingsOpen(false);
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text || busy) return;
    if (!apiBase) {
      setMessages((old) => [...old,
        { role: "user", content: text },
        { role: "assistant", content: "Please open Settings and enter your deployed ZIVO backend URL first." }
      ]);
      setInput("");
      return;
    }

    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const response = await fetch(apiBase + "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.filter((m) => m.role === "user" || m.role === "assistant")
            .map((m) => ({ role: m.role, content: m.content }))
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "The AI request failed.");
      setMessages((old) => [...old, { role: "assistant", content: data.message || "No response received." }]);
    } catch (error) {
      setMessages((old) => [...old, {
        role: "assistant",
        content: "I couldn't reach the ZIVO AI backend. Check the backend URL and make sure the server is running. " + error.message
      }]);
    } finally {
      setBusy(false);
    }
  }

  function newChat() {
    setMessages([{ role: "assistant", content: "New chat started. What would you like to explore?" }]);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#0b0c12" />
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>ZI<Text style={styles.brandAccent}>V</Text>O AI</Text>
            <Text style={styles.subheading}>Your AI workspace</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerButton} onPress={newChat}><Text style={styles.headerButtonText}>＋ New</Text></TouchableOpacity>
            <TouchableOpacity style={styles.headerButton} onPress={() => setSettingsOpen(!settingsOpen)}><Text style={styles.headerButtonText}>⚙</Text></TouchableOpacity>
          </View>
        </View>

        {settingsOpen && (
          <View style={styles.settings}>
            <Text style={styles.settingsTitle}>Connect your ZIVO backend</Text>
            <Text style={styles.settingsHint}>Enter the HTTPS URL where server.py is deployed. Never enter an API key here.</Text>
            <TextInput
              value={draftUrl}
              onChangeText={setDraftUrl}
              placeholder="https://your-zivo-backend.example"
              placeholderTextColor="#777b8e"
              autoCapitalize="none"
              keyboardType="url"
              style={styles.urlInput}
            />
            <TouchableOpacity style={styles.saveButton} onPress={saveBackend}><Text style={styles.saveText}>Save backend URL</Text></TouchableOpacity>
          </View>
        )}

        <FlatList
          ref={listRef}
          style={styles.list}
          contentContainerStyle={styles.messageList}
          data={messages}
          keyExtractor={(_, index) => String(index)}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          ListHeaderComponent={<View style={styles.welcome}><Text style={styles.sparkle}>✦</Text><Text style={styles.welcomeTitle}>What can I help you with?</Text><Text style={styles.welcomeText}>Ask questions, explore ideas and work with your data.</Text></View>}
          renderItem={({ item }) => (
            <View style={[styles.messageRow, item.role === "user" ? styles.userRow : styles.assistantRow]}>
              {item.role === "assistant" && <View style={styles.avatar}><Text style={styles.avatarText}>✦</Text></View>}
              <View style={[styles.bubble, item.role === "user" ? styles.userBubble : styles.assistantBubble]}>
                <Text style={styles.messageText}>{item.content}</Text>
              </View>
              {item.role === "user" && <View style={styles.userAvatar}><Text style={styles.avatarText}>Y</Text></View>}
            </View>
          )}
        />

        {busy && <View style={styles.loading}><ActivityIndicator color="#b4a1ff" /><Text style={styles.loadingText}>ZIVO is thinking…</Text></View>}
        <View style={styles.composer}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Message ZIVO AI..."
            placeholderTextColor="#85899a"
            multiline
            style={styles.input}
          />
          <TouchableOpacity style={[styles.sendButton, (!input.trim() || busy) && styles.sendDisabled]} onPress={sendMessage} disabled={!input.trim() || busy}>
            <Text style={styles.sendText}>↑</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.footer}>AI responses can be inaccurate. Verify important information.</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0b0c12" },
  container: { flex: 1, backgroundColor: "#0b0c12" },
  header: { minHeight: 70, paddingHorizontal: 18, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#252735", flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brand: { color: "#f4f2ff", fontSize: 24, fontWeight: "900", letterSpacing: 1 },
  brandAccent: { color: "#a78bfa" },
  subheading: { color: "#9296a8", fontSize: 12, marginTop: 2 },
  headerActions: { flexDirection: "row", gap: 8 },
  headerButton: { minHeight: 42, paddingHorizontal: 13, justifyContent: "center", borderWidth: 1, borderColor: "#36394b", borderRadius: 12, backgroundColor: "#171923" },
  headerButtonText: { color: "#eeeaff", fontWeight: "600" },
  settings: { margin: 14, padding: 15, borderRadius: 15, borderWidth: 1, borderColor: "#39334f", backgroundColor: "#171923" },
  settingsTitle: { color: "#f4f2ff", fontWeight: "700", fontSize: 16 },
  settingsHint: { color: "#a3a6b5", fontSize: 12, lineHeight: 18, marginTop: 7, marginBottom: 12 },
  urlInput: { color: "#fff", backgroundColor: "#0f111a", borderColor: "#393c4d", borderWidth: 1, borderRadius: 10, padding: 12, minHeight: 46 },
  saveButton: { backgroundColor: "#b4a1ff", padding: 12, borderRadius: 10, alignItems: "center", marginTop: 10, minHeight: 44, justifyContent: "center" },
  saveText: { color: "#171321", fontWeight: "800" },
  list: { flex: 1 },
  messageList: { paddingHorizontal: 15, paddingTop: 25, paddingBottom: 18, flexGrow: 1 },
  welcome: { alignItems: "center", paddingHorizontal: 12, paddingBottom: 26 },
  sparkle: { color: "#d6caff", fontSize: 27, marginBottom: 10 },
  welcomeTitle: { color: "#f4f2ff", fontSize: 24, fontWeight: "700", textAlign: "center" },
  welcomeText: { color: "#9296a8", fontSize: 13, textAlign: "center", marginTop: 8, lineHeight: 19 },
  messageRow: { flexDirection: "row", marginBottom: 16, alignItems: "flex-start", gap: 8 },
  assistantRow: { justifyContent: "flex-start" },
  userRow: { justifyContent: "flex-end" },
  avatar: { width: 30, height: 30, borderRadius: 10, backgroundColor: "#6853ae", alignItems: "center", justifyContent: "center" },
  userAvatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: "#34364a", alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontWeight: "800" },
  bubble: { maxWidth: "84%", padding: 12, borderRadius: 15 },
  assistantBubble: { backgroundColor: "#171923", borderWidth: 1, borderColor: "#292c3a" },
  userBubble: { backgroundColor: "#29263d", borderWidth: 1, borderColor: "#494064" },
  messageText: { color: "#f0eff7", fontSize: 14, lineHeight: 21 },
  loading: { flexDirection: "row", alignItems: "center", gap: 9, paddingHorizontal: 18, paddingBottom: 8 },
  loadingText: { color: "#a9a2c9", fontSize: 12 },
  composer: { marginHorizontal: 12, marginBottom: 7, padding: 9, backgroundColor: "#171923", borderWidth: 1, borderColor: "#3a3d4e", borderRadius: 17, flexDirection: "row", alignItems: "flex-end", gap: 8 },
  input: { flex: 1, color: "#fff", minHeight: 42, maxHeight: 120, paddingHorizontal: 7, paddingTop: 9, fontSize: 15 },
  sendButton: { width: 42, height: 42, borderRadius: 12, backgroundColor: "#eeeaff", alignItems: "center", justifyContent: "center" },
  sendDisabled: { opacity: 0.35 },
  sendText: { color: "#171321", fontWeight: "900", fontSize: 23 },
  footer: { color: "#777b8e", textAlign: "center", fontSize: 10, paddingBottom: 8, paddingHorizontal: 10 }
});