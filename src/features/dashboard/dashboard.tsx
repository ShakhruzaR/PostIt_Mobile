import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { clearSession, getSession, Session } from "../../services/session";
import { api, AuthError } from "../board/api";
import { Board } from "../board/types";
import CreateModal from "./createModal";


function BoardCard({
    title,
    onPress,
}: {
    title: string;
    onPress: () => void;
}) {
    return (
        <Pressable style={styles.boardCard} onPress={onPress}>
            <Image
                source={require("../../../assets/images/note_yellow.png")}
                style={styles.boardNote}
                resizeMode="stretch"
            />
            
            <Text style={styles.boardTitle}>{title}</Text>
            <Text style={styles.boardArrow}>›</Text>
        </Pressable>
    );
}


export default function Dashboard() {
    const [user, setUser] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);
    const [boards, setBoards] = useState<Board[]>([]);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [modal, setModal] = useState(false);

    useEffect(() => {
        async function loadSession() {
            const session = await getSession();

            if (!session)
            {
                router.replace("/auth/login");
                return;
            }

            setUser(session);

            try
            {
                const data = await api.listBoards();
                setBoards(data.boards);
            } catch (err) 
            {
                if (err instanceof AuthError) {
                    await clearSession();
                    router.replace("/");
                    return;
                }
                setError((err as Error).message || "Failed to load boards.");
            } finally
            {
                setLoading(false);
            }

        }

        loadSession();
    }, []);

    const filteredBoards = boards.filter((board) =>
        board.title.toLowerCase().includes(search.toLowerCase())
    );

    const myBoards = filteredBoards.filter(
        (board) => String(board.ownerId) === String(user?.id)
    );

    const sharedBoards = filteredBoards.filter(
        (board) => String(board.ownerId) !== String(user?.id)
    );

        
    function handleCreate() {
        setModal(true);
    }

    function handleSignOut() {
        clearSession();
        router.replace("/auth/login");
    }



    if(loading)
    {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" color="#000000" />
                <Text>Loading Dashboard...</Text>
            </View>
        );
    }

    
    return (
        <View style={styles.container}>
            <Image
                source={require("../../../assets/images/cork.png")}
                style={styles.backgroundImage}
                resizeMode="repeat"
            />

            {/* Dashboard Header */}
            <View style={styles.header}>


                <View style={styles.headerActions}>
                    <Pressable onPress={handleCreate}>
                        <Text style={styles.headerButton}>+ Create</Text>
                    </Pressable>

                    <Pressable onPress={handleSignOut}>
                        <Text style={styles.headerButton}>Sign Out</Text>
                    </Pressable>
                </View>
            </View>

            {/* Page Title */}
            <Text style={styles.title}>PostIt!</Text>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.search}
                    placeholder="Search for a Board..."
                    value={search}
                    onChangeText={setSearch}
                    autoCapitalize="none"
                />
            </View>

            <ScrollView style={styles.boardScroll}>
                {/* My Boards */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>My Boards</Text>

                    {myBoards.length === 0 ? (
                        <Text style={styles.emptyText}>No Boards</Text>
                    ) : (
                        myBoards.map((board) => (
                            <BoardCard
                                key={board._id}
                                title={board.title}
                                onPress={() =>
                                    router.push(`/board/${board._id}`)
                                }
                            />
                        ))
                    )}
                </View>

                {/* Shared Boards */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Shared Boards</Text>

                    {sharedBoards.length === 0 ? (
                        <Text style={styles.emptyText}>No Shared Boards</Text>
                    ) : (
                        sharedBoards.map((board) => (
                            <BoardCard
                                key={board._id}
                                title={board.title}
                                onPress={() =>
                                    router.push(`/board/${board._id}`)
                                }
                            />
                        ))
                    )}
                </View>
            </ScrollView>

            {modal && (
                <CreateModal
                    onClose={() => setModal(false)}
                    onCreate={async () => {
                        const result = await api.listBoards();
                        setBoards(result.boards);
                    }}
                />
            )}
        </View>
    );
}


const styles = StyleSheet.create({
    container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#b78656',
    },

    backgroundImage: {
        position: "absolute",
        width: "100%",
        height: "100%",
    },

    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginTop: 20,
        marginBottom: 12,
    },

    welcome: {
        fontSize: 17,
        fontWeight: "bold",
        color: "#2b2119",
    },

    headerActions: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 16,
    },

    headerButton: {
        backgroundColor: '#ffffff',
        alignItems: 'center',
        paddingVertical: 12,
        borderRadius: 5,
        marginBottom: 16,
        width: 100,
        textAlign: 'center',
        fontFamily: "PatrickHand_400Regular",
        borderWidth: 1,
        borderColor: '#cf6800',
    },

    title: {
        fontSize: 32,
        fontWeight: "bold",
        color: "#2b2119",
        textAlign: "center",
        marginBottom: 16,
        fontFamily: "PatrickHand_400Regular",
    },

    searchContainer: {
        width: "100%",
        alignItems: "center",
    },

    search: {
        width: "100%",
        maxWidth: 600,
        backgroundColor: "#f7f5f0",
        padding: 16,
        borderRadius: 6,
        fontSize: 16,
        marginBottom: 16,
        color: "#2b2119",
        fontFamily: "PatrickHand_400Regular",
    },

    boardScroll: {
        flex: 1,
    },

    section: {
        width: "100%",
        marginBottom: 16,
    },

    sectionTitle: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#2b2119",
        textAlign: "center",
        marginBottom: 12,
    },

    emptyText: {
        textAlign: "center",
        fontSize: 20,
        fontWeight: "bold",
        color: "#2b2119",
    },

    boardCard: {
        width: "100%",
        minHeight: 90,
        marginBottom: 12,
        paddingHorizontal: 25,
        paddingVertical: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    boardNote: {
        position: "absolute",
        width: "100%",
        height: "120%",
    },

    boardTitle: {
        fontSize: 20,
        color: "#2b2119",
        fontWeight: "bold",
        fontFamily: "PatrickHand_400Regular",
    },

    boardArrow: {
        fontSize: 26,
        color: "#2b2119",
    },


});


