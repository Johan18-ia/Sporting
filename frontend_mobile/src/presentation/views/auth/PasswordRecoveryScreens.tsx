import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { isAxiosError } from 'axios';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { ApiDelivery } from '../../../data/sources/remote/api/ApiDelivery';
import { RootStackParamList } from '../../../navigation/RootStackParamList';
import { MyColors } from '../../theme/AppTheme';
import { isValidEmail } from '../../../utils/validators';

type RecoveryNavigation = StackNavigationProp<RootStackParamList>;

const getErrorMessage = (error: unknown, fallback: string) => {
    if (isAxiosError(error)) {
        return error.response?.data?.message || error.message || fallback;
    }
    return error instanceof Error ? error.message : fallback;
};

const RecoveryFrame = ({ title, subtitle, children }: {
    title: string;
    subtitle: string;
    children: React.ReactNode;
}) => (
    <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            <View style={styles.header}>
                <Text style={styles.brand}>SPORTING</Text>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.subtitle}>{subtitle}</Text>
            </View>
            {children}
        </ScrollView>
    </KeyboardAvoidingView>
);

export const ForgotPasswordScreen = () => {
    const navigation = useNavigation<RecoveryNavigation>();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const requestCode = async () => {
        const normalizedEmail = email.trim().toLowerCase();
        if (!isValidEmail(normalizedEmail)) {
            setError('Ingresa un correo electrónico válido.');
            return;
        }

        setLoading(true);
        setError('');
        try {
            const response = await ApiDelivery.post('/users/forgot-password', { email: normalizedEmail });
            if (response.data?.success === false) {
                setError(response.data.message || 'No se pudo generar el código.');
                return;
            }
            navigation.navigate('ResetPassword', { email: normalizedEmail });
        } catch (requestError) {
            setError(getErrorMessage(requestError, 'No se pudo enviar el código.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <RecoveryFrame
            title="Recuperar contraseña"
            subtitle="Te enviaremos un código de recuperación a tu correo."
        >
            <View style={styles.form}>
                {error ? <Text style={styles.error}>{error}</Text> : null}
                <Text style={styles.label}>Correo electrónico</Text>
                <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={(value) => {
                        setEmail(value);
                        setError('');
                    }}
                    placeholder="usuario@ejemplo.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!loading}
                    autoComplete="email"
                />
                <TouchableOpacity style={styles.primaryButton} onPress={requestCode} disabled={loading}>
                    {loading
                        ? <ActivityIndicator color="#fff" />
                        : <Text style={styles.primaryButtonText}>Enviar código</Text>}
                </TouchableOpacity>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('Login')}>
                    <Ionicons name="arrow-back" size={18} color={MyColors.primary} />
                    <Text style={styles.backButtonText}>Volver al inicio de sesión</Text>
                </TouchableOpacity>
            </View>
        </RecoveryFrame>
    );
};

export const ResetPasswordScreen = () => {
    const navigation = useNavigation<RecoveryNavigation>();
    const route = useRoute<RouteProp<RootStackParamList, 'ResetPassword'>>();
    const email = route.params.email;
    const [code, setCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [error, setError] = useState('');
    const [info, setInfo] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (!success) return;
        const timeout = setTimeout(() => navigation.navigate('Login'), 1800);
        return () => clearTimeout(timeout);
    }, [navigation, success]);

    const submit = async () => {
        if (!code.trim() || !newPassword || !confirmPassword) {
            setError('Completa todos los campos.');
            return;
        }
        if (newPassword.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setError('Las contraseñas no coinciden.');
            return;
        }

        setLoading(true);
        setError('');
        setInfo('');
        try {
            const response = await ApiDelivery.post('/users/reset-password', {
                email,
                code: code.trim(),
                newPassword
            });
            if (response.data?.success === false) {
                setError(response.data.message || 'No se pudo cambiar la contraseña.');
                return;
            }
            setSuccess(response.data?.message || 'Contraseña actualizada. Te llevaremos al inicio de sesión.');
        } catch (requestError) {
            setError(getErrorMessage(requestError, 'No se pudo cambiar la contraseña.'));
        } finally {
            setLoading(false);
        }
    };

    const resendCode = async () => {
        setResending(true);
        setError('');
        setInfo('');
        try {
            const response = await ApiDelivery.post('/users/forgot-password', { email });
            if (response.data?.success === false) {
                setError(response.data.message || 'No se pudo reenviar el código.');
                return;
            }
            setInfo(response.data?.message || 'Si la cuenta existe, recibirás un nuevo código.');
        } catch (requestError) {
            setError(getErrorMessage(requestError, 'No se pudo reenviar el código.'));
        } finally {
            setResending(false);
        }
    };

    return (
        <RecoveryFrame
            title="Nueva contraseña"
            subtitle="Ingresa el código enviado y crea una nueva contraseña."
        >
            <View style={styles.form}>
                {error ? <Text style={styles.error}>{error}</Text> : null}
                {info ? <Text style={styles.info}>{info}</Text> : null}
                {success ? <Text style={styles.info}>{success}</Text> : null}

                <Text style={styles.label}>Correo electrónico</Text>
                <TextInput style={styles.input} value={email} editable={false} selectTextOnFocus={false} />

                <Text style={styles.label}>Código de recuperación</Text>
                <TextInput
                    style={styles.input}
                    value={code}
                    onChangeText={setCode}
                    placeholder="6 dígitos"
                    keyboardType="number-pad"
                    maxLength={6}
                    editable={!loading && !success}
                />

                <Text style={styles.label}>Nueva contraseña</Text>
                <TextInput
                    style={styles.input}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    placeholder="Mínimo 6 caracteres"
                    secureTextEntry
                    autoComplete="new-password"
                    editable={!loading && !success}
                />

                <Text style={styles.label}>Confirmar contraseña</Text>
                <TextInput
                    style={styles.input}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Repite la contraseña"
                    secureTextEntry
                    autoComplete="new-password"
                    editable={!loading && !success}
                />

                <TouchableOpacity style={styles.primaryButton} onPress={submit} disabled={loading || Boolean(success)}>
                    {loading
                        ? <ActivityIndicator color="#fff" />
                        : <Text style={styles.primaryButtonText}>Restablecer contraseña</Text>}
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={resendCode}
                    disabled={loading || resending || Boolean(success)}
                >
                    {resending
                        ? <ActivityIndicator size="small" color={MyColors.primary} />
                        : <Text style={styles.backButtonText}>¿No recibiste el código? Reenviar</Text>}
                </TouchableOpacity>
            </View>
        </RecoveryFrame>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f7f4f4'
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24
    },
    header: {
        alignItems: 'center',
        marginBottom: 28
    },
    brand: {
        color: MyColors.primary,
        fontSize: 24,
        fontWeight: '900',
        letterSpacing: 2,
        marginBottom: 18
    },
    title: {
        color: '#1a1a1a',
        fontSize: 24,
        fontWeight: '800',
        textAlign: 'center'
    },
    subtitle: {
        color: '#777',
        fontSize: 14,
        lineHeight: 20,
        textAlign: 'center',
        marginTop: 8
    },
    form: {
        backgroundColor: '#fff',
        borderRadius: 18,
        padding: 20,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 3
    },
    label: {
        color: '#333',
        fontSize: 13,
        fontWeight: '700',
        marginBottom: 7,
        marginTop: 12
    },
    input: {
        borderWidth: 1,
        borderColor: '#e5dddd',
        borderRadius: 10,
        paddingHorizontal: 13,
        paddingVertical: 12,
        color: '#222',
        fontSize: 15,
        backgroundColor: '#fff'
    },
    primaryButton: {
        minHeight: 48,
        borderRadius: 10,
        backgroundColor: MyColors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 22
    },
    primaryButtonText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '700'
    },
    backButton: {
        minHeight: 42,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7,
        marginTop: 14
    },
    backButtonText: {
        color: MyColors.primary,
        fontSize: 13,
        fontWeight: '600'
    },
    error: {
        color: '#b42318',
        fontSize: 13,
        marginBottom: 6
    },
    info: {
        color: '#197247',
        fontSize: 13,
        marginBottom: 6
    }
});
