import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { resetPassword } from "../../services/authServices";


export default function ResetPass()
{
  
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [confirm, setConfirm] = useState("");

  const { token } = useLocalSearchParams<{ token: string }>();

    async function handleSubmit()
    {
        setMessage("");

        if (password !== confirm) return setMessage("Passwords must match");

        setIsLoading(true);

        if(password == confirm){
            try {
                const res = await resetPassword(token, password);

                setMessage("New password set! Sending you to the Login Page...");
                    
                router.replace("/");
                return;
                
            } catch (error) {
                setMessage((error as Error).message);
            } finally {
                setIsLoading(false);
            }
        }
    }

    if (!token || Array.isArray(token)) {
        return (
            <View>
                <Text>Link has expired.</Text>
            </View>
        );
    }

    const invalidToken = !token || Array.isArray(token);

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

            {invalidToken ? (
                <>
                    <Text style={styles.title}>Link Expired</Text>

                    <Text style={styles.description}>
                        This password reset link is invalid or has expired.
                        Please request a new one.
                    </Text>

                    <TouchableOpacity
                        style={styles.button}
                        onPress={() => router.replace("./forgotPassword")}
                    >
                        <Text style={styles.buttonText}>
                            Request New Link
                        </Text>
                    </TouchableOpacity>
                </>
            ) : (
                <>
                    <Text style={styles.title}>Reset Password</Text>

                    <Text style={styles.description}>
                        Enter your new password below.
                    </Text>

                    <TextInput
                        style={styles.input}
                        placeholder="New Password"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        autoCapitalize="none"
                        autoComplete="new-password"
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="Confirm New Password"
                        value={confirm}
                        onChangeText={setConfirm}
                        secureTextEntry
                        autoCapitalize="none"
                        autoComplete="new-password"
                    />

                    {message !== "" && (
                        <Text style={styles.errorMessage}>
                            {message}
                        </Text>
                    )}

                    <TouchableOpacity
                        style={styles.button}
                        onPress={handleSubmit}
                        disabled={isLoading}
                    >
                        <Text style={styles.buttonText}>
                            {isLoading ? "Resetting..." : "Reset Password"}
                        </Text>
                    </TouchableOpacity>
                </>
            )}

            <TouchableOpacity
                style={styles.backButton} 
                onPress={() => router.replace("/")}
            >
                <Text style={styles.backButtonText}>
                    Back to Login
                </Text>
            </TouchableOpacity>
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
        height: "120%",
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#2b2119",
        marginBottom: 12,
        textAlign: "center",
        fontFamily: "PatrickHand_400Regular",
    },
    description: {
        fontSize: 15,
        color: "#2b2119",
        textAlign: "center",
        marginBottom: 24,
        lineHeight: 22,
        fontFamily: "PatrickHand_400Regular",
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
        fontFamily: "PatrickHand_400Regular",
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
        fontFamily: "PatrickHand_400Regular",
    },
    errorMessage: {
        color: "#000000",
        textAlign: "center",
        marginTop: 14,
        fontFamily: "PatrickHand_400Regular",
    },
    successMessage: {
        color: "#198754",
        textAlign: "center",
        marginTop: 14,
        fontFamily: "PatrickHand_400Regular",
    },
    backButton: {
        marginTop: 20,
        alignSelf: "flex-start",
    },
    backButtonText: {
        color: "#000000",
        fontWeight: "bold",
        fontSize: 15,
        fontFamily: "PatrickHand_400Regular",
    },
});
