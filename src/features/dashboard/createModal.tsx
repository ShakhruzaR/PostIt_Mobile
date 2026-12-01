import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { api } from "../board/api";

interface CreateModalProps {
  onClose: () => void;
  onCreate: () => void;
}

export default function CreateModal({onClose, onCreate }: CreateModalProps) {

    const [title, setTitle] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState("");

    async function handleCreate() {
        setMessage("");
        setIsLoading(true);

        try{
            await api.createBoard(title.trim() || "Unititled");

            onCreate();
            onClose();
        } catch (error) {
            setMessage((error as Error).message || "Could not create board.");
        } finally 
        {
            setIsLoading(false);
        }
    }

    return (
        <Modal transparent={true} animationType="fade" visible={true} onRequestClose={onClose}>
            <View style = {styles.overlay}>
                <View style={styles.modalContainer}>
                    <Text style={styles.title}>Create Board</Text>

                    <TextInput
                        style={styles.input}
                        value={title}
                        onChangeText={setTitle}
                        placeholder="Enter New Board Title"
                        maxLength={80}
                    />

                    {message ? (
                        <Text style={styles.error}>{message}</Text>
                    ) : null}
                    
                    <View style={styles.buttons}>
                        <Pressable
                            style={styles.closeButton}
                            onPress={onClose}
                            disabled={isLoading}
                        >
                            <Text style={styles.buttonText}>Close</Text>
                        </Pressable>

                        <Pressable
                            style={styles.createButton}
                            onPress={handleCreate}
                            disabled={isLoading}
                        >
                            <Text style={styles.buttonText}>
                                {isLoading ? "Creating..." : "Create"}
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );  
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "#00000066",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    modalContainer: {
        width: "100%",
        maxWidth: 400,
        backgroundColor: "#f7f5f0",
        borderRadius: 10,
        padding: 24,
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#2b2119",
        textAlign: "center",
        marginBottom: 20,
    },
    input: {
        backgroundColor: "#ffffff",
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 6,
        padding: 14,
        fontSize: 16,
        color: "#2b2119",
        marginBottom: 20,
        fontFamily: "PatrickHand_400Regular",
    },
    error: {
        color: "#d9342b",
        marginBottom: 12,
        textAlign: "center",
    },
    buttons: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 12,
    },
    closeButton: {
        backgroundColor: "#3f3f3f",
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 6,
    },
    createButton: {
        backgroundColor: "#198754",
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 6,
    },
    buttonText: {
        color: "#ffffff",
        fontWeight: "bold",
        fontSize: 15,
        fontFamily: "PatrickHand_400Regular",
    },
});
