
import { getSession } from "@/services/session";
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";


export default function Index()
{
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  useEffect(() => {
    async function checkSession() {
      try 
      {
        const session = await getSession();
        setIsLoggedIn(!!session);

      } catch (error) 
      {
        console.error("Error checking session:", error);
        setIsLoggedIn(false);
      } finally 
      {
        setIsLoading(false);
      }
    }

    checkSession();
  }, []);

  if(isLoading)
  {
    return(
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return isLoggedIn ? <Redirect href="/dashboard" /> : <Redirect href="/auth/login" />;
}