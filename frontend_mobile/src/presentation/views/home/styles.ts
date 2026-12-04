// Encargado: Estilos - Home
// Descripción: Estilos modulares para la pantalla pública Home
// Archivo: src/presentation/views/home/styles.ts
// ============================================
// src/presentation/views/home/styles.ts
import { StyleSheet } from 'react-native';
import { MyColors } from '../../theme/AppTheme';

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },

    // ===== HERO =====
    hero: {
        backgroundColor: MyColors.primary,
        paddingHorizontal: 24,
        paddingTop: 70,
        paddingBottom: 32,
    },
    heroEyebrow: {
        color: '#ffcdd2',
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 10,
    },
    heroTitle: {
        color: '#fff',
        fontSize: 28,
        fontWeight: '800',
        lineHeight: 34,
        marginBottom: 14,
    },
    heroSubtitle: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 24,
    },
    heroActions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    heroBtnPrimary: {
        backgroundColor: '#fff',
        paddingVertical: 12,
        paddingHorizontal: 22,
        borderRadius: 8,
    },
    heroBtnPrimaryText: {
        color: MyColors.primary,
        fontWeight: '700',
        fontSize: 14,
    },
    heroBtnSecondary: {
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.5)',
        paddingVertical: 12,
        paddingHorizontal: 22,
        borderRadius: 8,
    },
    heroBtnSecondaryText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 14,
    },
    heroBtnLogin: {
        paddingVertical: 12,
        paddingHorizontal: 14,
        justifyContent: 'center',
    },
    heroBtnLoginText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 13,
    },
    heroVisual: {
        minHeight: 116,
        marginTop: 28,
        padding: 18,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.12)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
        flexDirection: 'row',
        alignItems: 'center',
    },
    heroBall: {
        width: 76,
        height: 76,
        borderRadius: 38,
        backgroundColor: 'rgba(255,255,255,0.18)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    heroVisualCopy: {
        flex: 1,
    },
    heroVisualTitle: {
        color: '#fff',
        fontSize: 17,
        fontWeight: '800',
        marginBottom: 5,
    },
    heroVisualText: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 12,
    },

    // ===== FORMACION Y DESTACADOS =====
    pillars: {
        padding: 24,
        backgroundColor: '#fff',
    },
    pillarCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: '#fff',
        padding: 16,
        marginTop: 12,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#eee',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 5,
        elevation: 1,
    },
    pillarCopy: {
        flex: 1,
        marginLeft: 13,
    },
    pillarTitle: {
        color: '#282323',
        fontSize: 15,
        fontWeight: '800',
        marginBottom: 4,
    },
    pillarText: {
        color: '#686060',
        fontSize: 13,
        lineHeight: 19,
    },
    highlights: {
        padding: 24,
        backgroundColor: '#f7f4f4',
    },
    highlightCard: {
        minHeight: 110,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 18,
        borderRadius: 14,
        marginTop: 12,
    },
    highlightRed: {
        backgroundColor: MyColors.primary,
    },
    highlightDark: {
        backgroundColor: '#292626',
    },
    highlightCopy: {
        flex: 1,
        marginLeft: 14,
    },
    highlightTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '800',
        marginBottom: 5,
    },
    highlightText: {
        color: 'rgba(255,255,255,0.82)',
        fontSize: 13,
        lineHeight: 19,
    },
    ctaBand: {
        padding: 20,
        marginTop: 20,
        borderRadius: 16,
        backgroundColor: '#6f0000',
    },
    ctaTitle: {
        color: '#fff',
        fontSize: 19,
        fontWeight: '800',
        marginBottom: 8,
    },
    ctaText: {
        color: 'rgba(255,255,255,0.82)',
        fontSize: 13,
        lineHeight: 19,
        marginBottom: 16,
    },
    ctaButton: {
        alignSelf: 'flex-start',
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 8,
        backgroundColor: '#fff',
    },
    ctaButtonText: {
        color: MyColors.primary,
        fontSize: 13,
        fontWeight: '800',
    },

    // ===== SOBRE NOSOTROS =====
    about: {
        padding: 24,
        backgroundColor: '#fff',
    },
    sectionEyebrow: {
        color: MyColors.primary,
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 6,
    },
    sectionTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#333',
        marginBottom: 14,
    },
    aboutText: {
        fontSize: 14,
        lineHeight: 21,
        color: '#555',
        marginBottom: 12,
    },
    aboutListItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
    },
    aboutListText: {
        color: '#555',
        fontSize: 13,
        marginLeft: 8,
    },

    // ===== CATALOGO =====
    catalog: {
        padding: 24,
        backgroundColor: MyColors.background,
    },
    catalogSubtitle: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginBottom: 20,
    },
    errorText: {
        color: MyColors.danger,
        textAlign: 'center',
        marginTop: 10,
    },
    emptyText: {
        color: '#999',
        textAlign: 'center',
        marginTop: 10,
        fontStyle: 'italic',
    },
    productCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 5,
        elevation: 2,
    },
    productImage: {
        width: '100%',
        height: 180,
        backgroundColor: MyColors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    productImageInner: {
        width: '100%',
        height: '100%',
    },
    productImageNoImage: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 18,
        textAlign: 'center',
        paddingHorizontal: 12,
    },
    productBody: {
        padding: 16,
    },
    productName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#333',
        marginBottom: 4,
    },
    productDescription: {
        fontSize: 13,
        color: '#666',
        marginBottom: 14,
    },
    productFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    productPrice: {
        fontSize: 16,
        fontWeight: '700',
        color: '#333',
    },
    productBtn: {
        backgroundColor: '#25d366',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
    },
    productBtnText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
});