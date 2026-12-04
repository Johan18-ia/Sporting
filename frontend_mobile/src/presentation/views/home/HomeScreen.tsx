// Encargado: Home Público
// Descripción: Pantalla pública de inicio con catálogo y secciones informativas
// Archivo: src/presentation/views/home/HomeScreen.tsx
// ============================================
// src/presentation/views/home/HomeScreen.tsx
// ====================================================
// PANTALLA PUBLICA DE INICIO (equivalente a CatalogoView.jsx
// en el frontend web): hero + sobre nosotros + catalogo de
// productos. Accesible SIN iniciar sesion.
// ====================================================
import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../navigation/RootStackParamList';
import { MyColors } from '../../theme/AppTheme';
import { ApiDelivery } from '../../../data/sources/remote/api/ApiDelivery';
import { styles } from './styles';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

interface Product {
    id: number;
    nombre: string;
    descripcion: string;
    precio: number;
    imagen?: string;
}

export const HomeScreen = ({ showLoginAction = true }: { showLoginAction?: boolean }) => {
    const navigation = useNavigation<HomeScreenNavigationProp>();
    const scrollRef = useRef<ScrollView>(null);
    const catalogY = useRef(0);
    const aboutY = useRef(0);

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadProducts = async () => {
        setError(null);
        try {
            const response = await ApiDelivery.get('/products');
            // El backend envuelve la respuesta como { success, message, data }.
            const productsData = Array.isArray(response.data) ? response.data : (response.data?.data || []);
            setProducts(productsData);
        } catch (err) {
            console.error('Error loading products:', err);
            setError('No se pudieron cargar los productos');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        loadProducts();
    };

    const scrollToCatalog = () => {
        scrollRef.current?.scrollTo({ y: catalogY.current, animated: true });
    };
    const scrollToAbout = () => {
        scrollRef.current?.scrollTo({ y: aboutY.current, animated: true });
    };

    return (
        <ScrollView
            ref={scrollRef}
            style={styles.container}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[MyColors.primary]} />
            }
        >
            {/* ===================== HERO ===================== */}
            <View style={styles.hero}>
                <Text style={styles.heroEyebrow}>— Escuela de Microfútbol —</Text>
                <Text style={styles.heroTitle}>Forma tus campeones con Sporting</Text>
                <Text style={styles.heroSubtitle}>
                    Plataforma y escuela orientadas a la formación deportiva: categorías, horarios,
                    equipos y torneos en un solo lugar.
                </Text>
                <View style={styles.heroActions}>
                    <TouchableOpacity style={styles.heroBtnPrimary} onPress={scrollToCatalog}>
                        <Text style={styles.heroBtnPrimaryText}>Ver Catálogo</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.heroBtnSecondary} onPress={scrollToAbout}>
                        <Text style={styles.heroBtnSecondaryText}>Conocer más</Text>
                    </TouchableOpacity>
                    {showLoginAction && (
                        <TouchableOpacity
                            style={styles.heroBtnLogin}
                            onPress={() => navigation.navigate('Login')}
                        >
                            <Text style={styles.heroBtnLoginText}>Iniciar sesión</Text>
                        </TouchableOpacity>
                    )}
                </View>
                <View style={styles.heroVisual}>
                    <View style={styles.heroBall}>
                        <Ionicons name="football" size={46} color="#fff" />
                    </View>
                    <View style={styles.heroVisualCopy}>
                        <Text style={styles.heroVisualTitle}>Crecer jugando</Text>
                        <Text style={styles.heroVisualText}>Disciplina · Equipo · Competencia</Text>
                    </View>
                </View>
            </View>

            <View style={styles.pillars}>
                <Text style={styles.sectionEyebrow}>Por qué Sporting</Text>
                <Text style={styles.sectionTitle}>Formación, orden y competencia</Text>
                <View style={styles.pillarCard}>
                    <Ionicons name="fitness-outline" size={24} color={MyColors.primary} />
                    <View style={styles.pillarCopy}>
                        <Text style={styles.pillarTitle}>Formación deportiva</Text>
                        <Text style={styles.pillarText}>Entrenamientos pensados para desarrollar técnica y confianza.</Text>
                    </View>
                </View>
                <View style={styles.pillarCard}>
                    <Ionicons name="calendar-outline" size={24} color={MyColors.primary} />
                    <View style={styles.pillarCopy}>
                        <Text style={styles.pillarTitle}>Organización clara</Text>
                        <Text style={styles.pillarText}>Categorías y horarios para que cada familia sepa qué sigue.</Text>
                    </View>
                </View>
                <View style={styles.pillarCard}>
                    <Ionicons name="trophy-outline" size={24} color={MyColors.primary} />
                    <View style={styles.pillarCopy}>
                        <Text style={styles.pillarTitle}>Competencia con valores</Text>
                        <Text style={styles.pillarText}>Torneos que promueven el juego limpio y el trabajo en equipo.</Text>
                    </View>
                </View>
            </View>

            <View style={styles.highlights}>
                <Text style={styles.sectionEyebrow}>En la cancha</Text>
                <Text style={styles.sectionTitle}>Inspiración, método y juego limpio</Text>
                <View style={[styles.highlightCard, styles.highlightRed]}>
                    <Ionicons name="flash-outline" size={25} color="#fff" />
                    <View style={styles.highlightCopy}>
                        <Text style={styles.highlightTitle}>Entrena con propósito</Text>
                        <Text style={styles.highlightText}>Cada sesión es una oportunidad para aprender y superarse.</Text>
                    </View>
                </View>
                <View style={[styles.highlightCard, styles.highlightDark]}>
                    <Ionicons name="people-outline" size={25} color="#fff" />
                    <View style={styles.highlightCopy}>
                        <Text style={styles.highlightTitle}>Crece en equipo</Text>
                        <Text style={styles.highlightText}>La confianza y el compañerismo también se entrenan.</Text>
                    </View>
                </View>
                <View style={styles.ctaBand}>
                    <Text style={styles.ctaTitle}>De la formación a la competencia</Text>
                    <Text style={styles.ctaText}>Explora los productos para acompañar cada entrenamiento.</Text>
                    <TouchableOpacity style={styles.ctaButton} onPress={scrollToCatalog}>
                        <Text style={styles.ctaButtonText}>Explorar catálogo</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* ===================== SOBRE NOSOTROS ===================== */}
            <View
                style={styles.about}
                onLayout={(event) => {
                    aboutY.current = event.nativeEvent.layout.y;
                }}
            >
                <Text style={styles.sectionEyebrow}>Quiénes somos</Text>
                <Text style={styles.sectionTitle}>Sobre Nosotros</Text>
                <Text style={styles.aboutText}>
                    Sporting Club es una escuela de microfútbol enfocada en la formación técnica,
                    física y en valores de niños y jóvenes. Contamos con categorías por año de
                    nacimiento, horarios de entrenamiento organizados y torneos internos para que
                    cada estudiante compita y crezca dentro del club.
                </Text>
                <Text style={styles.aboutText}>Disciplina, compañerismo y juego limpio, dentro y fuera de la cancha.</Text>
                <View style={styles.aboutListItem}>
                    <Ionicons name="checkmark-circle" size={18} color={MyColors.primary} />
                    <Text style={styles.aboutListText}>Registro de alumnos por año de nacimiento</Text>
                </View>
                <View style={styles.aboutListItem}>
                    <Ionicons name="checkmark-circle" size={18} color={MyColors.primary} />
                    <Text style={styles.aboutListText}>Planificación semanal de entrenamientos</Text>
                </View>
                <View style={styles.aboutListItem}>
                    <Ionicons name="checkmark-circle" size={18} color={MyColors.primary} />
                    <Text style={styles.aboutListText}>Equipos y torneos internos</Text>
                </View>
            </View>

            {/* ===================== CATALOGO ===================== */}
            <View
                style={styles.catalog}
                onLayout={(event) => {
                    catalogY.current = event.nativeEvent.layout.y;
                }}
            >
                <Text style={[styles.sectionEyebrow, { textAlign: 'center' }]}>Tienda oficial</Text>
                <Text style={[styles.sectionTitle, { textAlign: 'center' }]}>Catálogo</Text>
                <Text style={styles.catalogSubtitle}>
                    Encuentra todo lo que necesitas para tu entrenamiento.
                </Text>

                {loading && <ActivityIndicator size="large" color={MyColors.primary} style={{ marginTop: 20 }} />}
                {error && <Text style={styles.errorText}>{error}</Text>}

                {!loading && !error && products.length === 0 && (
                    <Text style={styles.emptyText}>No hay productos disponibles en este momento.</Text>
                )}

                {!loading && !error && products.map((product) => (
                    <View key={product.id} style={styles.productCard}>
                        <View style={styles.productImage}>
                            {product.imagen ? (
                                <Image source={{ uri: product.imagen }} style={styles.productImageInner} />
                            ) : (
                                <Text style={styles.productImageNoImage}>{product.nombre}</Text>
                            )}
                        </View>
                        <View style={styles.productBody}>
                            <Text style={styles.productName}>{product.nombre}</Text>
                            <Text style={styles.productDescription}>{product.descripcion || 'Sin descripción'}</Text>
                            <View style={styles.productFooter}>
                                <Text style={styles.productPrice}>${product.precio}</Text>
                                <TouchableOpacity style={styles.productBtn}>
                                    <Text style={styles.productBtnText}>Pedir por WhatsApp</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                ))}
            </View>
        </ScrollView>
    );
};