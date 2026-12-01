import { router } from "expo-router";
import { jwtDecode } from 'jwt-decode';
import { apiRequest } from './api';
import { clearSession, getToken, saveSession } from './session';

type LoginInput = {
    email: string;
    password: string;
}

type LoginResponse = {
    message?: string;
    error?: string;
    token: string;
    user: {
        id: string;
        name: string;
        email: string;
    }
}

type RegisterInput = {
    name: string;
    email: string;
    password: string;
}

export async function login(input: LoginInput) {
    const response = await apiRequest('/api/login', {
        method: 'POST',
        body: JSON.stringify(input)
    });

    const json = (await response.json().catch(() => ({}))) as LoginResponse;
    
    if(!response.ok)
    {
        throw new Error(json.error || json.message || 'Login failed');
    }

    
    await saveSession({token: json.token, id: json.user.id, name: json.user.name});
    //console.log('Login successful, session saved:', json.user);

    return json;
}

export async function logout()
{
    await clearSession();
    //call this using await logout();
}

export async function register(input: RegisterInput)
{
    const response = await apiRequest('/api/register', {
        method: 'POST',
        body: JSON.stringify(input)
    });

    if (!response.ok) {
        const json = await response.json();
        throw new Error(json.error || json.message || 'Registration failed');
    }

    console.log('Registration successful, user created:', input.email);
}

export async function getCurrentSession()
{
    const token = await getToken();

    if(!token) return null;

    let userId: string;

    try
    {
        const decoded = jwtDecode<{sub?: string}>(token);
        if(!decoded.sub)
        {
            await clearSession();
            return null;
        }

        userId = decoded.sub;
    } catch
    {
        await clearSession();
        return null;
    }

    const response = await apiRequest(`/api/users/${userId}`, {
        method: 'GET',
    });

    if(response.status == 401)
    {
        await clearSession();
        return null;
    }

    if (!response.ok) 
    {
        throw new Error(`Session verification failed: ${response.status}`);
    }

    return await response.json();
}

export async function resetPassword(token: string, newPassword: string)
{
    const response = await apiRequest('/api/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword}),
    });

    if(response.status === 204){
        router.replace('/');
        return { status: 204 };
    }

     const data = await response.json().catch(() => ({}));

    throw new Error(data.error || data.message || 'Unable to reset password.');
}

export async function forgotPassword(email: string)
{
    const response = await apiRequest('/api/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || data.message || 'Unable to process forgot password request.');
    }   

    return data;
}

export async function verifyEmail(token: string)
{
    const response = await apiRequest('/api/verify-email', {
        method: 'POST',
        body: JSON.stringify({ token }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || data.message || 'Unable to verify email address.');
    }   

    return data;
}

export async function verifyEmailResend(email: string)
{
    const response = await apiRequest('/api/resend-verification', {
        method: 'POST',
        body: JSON.stringify({ email }),
    });
    
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || data.message || 'Unable to resend verification email.');
    }   

    return data;
}