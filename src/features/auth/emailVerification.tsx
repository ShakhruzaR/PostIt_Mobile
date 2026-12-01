import { verifyEmailResend } from '@/services/authServices';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';


export default function EmailVerification()
{
    const { email: registeredEmail } = useLocalSearchParams<{ email: string }>();

    const [email, setEmail] = useState(registeredEmail || "");
    const [message, setMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        setEmail(registeredEmail ?? "");
    }, [registeredEmail]);


    async function handleSubmit() {
        setMessage("");
        setSuccessMessage("");  

        if (!email.trim()) {
            setMessage("Please enter your email address.");
            return;
        }
        
        setIsLoading(true);
        
        try {
            await verifyEmailResend(email.trim());
        
            setSuccessMessage("If an account exists with this email, a verification link has been sent.");
        } catch (error) {
            setMessage("Verification emails can't be sent right now. Please try again later.");
        } finally {
            setIsLoading(false);
        }
    }

    return(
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

                <Text style={styles.title}>Verify your email</Text> 
                <Text style={styles.description}>
                    Enter the email you signed up with and we'll send you a verification link.
                </Text>

                <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Email"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
            />

            <Pressable
                style={[styles.button, isLoading && styles.disabledButton]}
                onPress={handleSubmit}
                disabled={isLoading}
            >
                {isLoading ? (
                    <Text style={styles.buttonText}>Sending...</Text>
                ) : (
                    <Text style={styles.buttonText}>Send Verification Email</Text>
                )}
            </Pressable>

            {message ? (
                <View style={styles.errorContainer}>
                    {message ? (
                        <Text style={styles.errorMessage}>{message}</Text>
                    ) : null}
                </View>
            ): null}


            {successMessage ? (
                <Text style={styles.successMessage}>{successMessage}</Text>
            ) : null}
            
            </View>

            <View style={styles.loginContainer}>
                <Text style={styles.loginText}>Already verified? </Text>

                <Pressable onPress={() => router.replace("/auth/login")}>
                    <Text style={styles.loginLink}>Log in here!</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles =  StyleSheet.create({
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
        fontFamily: 'PatrickHand_400Regular',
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
        fontFamily: 'PatrickHand_400Regular',
    },
    disabledButton: {
        opacity: 0.6,
    },
    errorMessage: {
        color: "#9c0000",
        textAlign: "center",
        marginTop: 1,
        fontFamily: 'PatrickHand_400Regular',
    },
    errorContainer: {
        backgroundColor: "rgba(217, 52, 43, 0.10)",
        borderWidth: 1,
        borderColor: "rgba(217, 52, 43, 0.4)",
        borderRadius: 8,
        padding: 12,
        marginBottom: 0,
        marginTop: 8,
    },
    successMessage: {
        color: "#006400",
        textAlign: "center",
        marginTop: 14,
        fontFamily: 'PatrickHand_400Regular',
    },
    loginContainer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
    },

    loginText: {
        fontSize: 15,
        color: "#2b2119",
        fontFamily: "PatrickHand_400Regular",
    },

    loginLink: {
        fontSize: 15,
        color: "#000000",
        fontWeight: "bold",
        fontFamily: "PatrickHand_400Regular",
    },
});