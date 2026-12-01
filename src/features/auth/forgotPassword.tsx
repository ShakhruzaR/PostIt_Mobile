
import { useState } from "react";
import { Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { forgotPassword } from "../../services/authServices";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    async function handleSubmit() {
        setMessage("");
        setSuccessMessage("");

        if (!email.trim()) {
            setMessage("Please enter your email address.");
            return;
        }

        setIsLoading(true);

        try {
            await forgotPassword(email.trim());

            setSuccessMessage(
                "If an account exists with this email, a password reset link has been sent."
            );
        } catch (error) {
            setMessage((error as Error).message);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <View style={styles.container}>
            <Image
                  source={require("../../../assets/images/cork.png")}
                  style={styles.backgroundImage}
                  resizeMode="repeat"
                />

            <View style={styles.card}>
                <Image
                    source={require("../../../assets/images/note.png")}
                    style={styles.paperBackground}
                    resizeMode="stretch"
                />

                <Text style={styles.title}>Forgot Password?</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                />

                <TouchableOpacity
                    style={styles.button}
                    onPress={handleSubmit}
                    disabled={isLoading}
                >
                    <Text style={styles.buttonText}>
                        {isLoading ? "Sending..." : "Reset"}
                    </Text>
                </TouchableOpacity>

                {message !== "" && (
                    <Text style={styles.errorMessage}>{message}</Text>
                )}

                {successMessage !== "" && (
                    <Text style={styles.successMessage}>
                        {successMessage}
                    </Text>
                )}

            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#b78656",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    backgroundImage: {
        position: "absolute",
        width: "100%",
        height: "100%",
    },
    card: {
        width: "100%",
        maxWidth: 480,
        padding: 28,
        alignItems: "center",
    },
    paperBackground: {
        position: "absolute",
        width: "120%",
        height: "140%",
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#2b2119",
        marginBottom: 16,
        textAlign: "center",
    },
    description: {
        fontSize: 15,
        color: "#2b2119",
        textAlign: "center",
        marginBottom: 24,
        lineHeight: 22,
    },
    input: {
        width: "100%",
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        padding: 14,
        marginBottom: 16,
        fontSize: 16,
        color: "#2b2119",
        fontFamily: 'PatrickHand_400Regular',
    },
    button: {
        width: "100%",
        backgroundColor: "#ffc107",
        padding: 16,
        borderRadius: 8,
        alignItems: "center",
    },
    buttonText: {
        color: "#2b2119",
        fontSize: 16,
        fontWeight: "bold",
        fontFamily: 'PatrickHand_400Regular',
    },
    errorMessage: {
        color: "#000000",
        textAlign: "center",
        marginTop: 14,
        fontFamily: 'PatrickHand_400Regular',
    },
    successMessage: {
        color: "#198754",
        textAlign: "center",
        marginTop: 14,
        fontFamily: 'PatrickHand_400Regular',
    },
    backButton: {
        marginTop: 20,
    },
    backButtonText: {
        color: "#2f6fed",
        fontWeight: "bold",
        fontSize: 15,
    },
});
