
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function SplashScreen() {
  const router = useRouter();
  const progress = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(progress, {
        toValue: 1,
        duration: 1800,
        useNativeDriver: false,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      router.replace('/(tabs)');
    }, 2200);

    return () => clearTimeout(timer);
  }, []);

  const widthInterpolated = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>

      <View style={styles.decorCircleTop} />
      <View style={styles.decorCircleBottom} />

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View style={styles.iconWrapper}>
          <View style={styles.iconInner}>
            <Text style={styles.iconText}>P</Text>
          </View>
        </View>

        <Text style={styles.title}>PSIF</Text>

        <View style={styles.divider} />

        <Text style={styles.subtitle}>
          Plataforma de Suporte
          {'\n'}
          Psicopedagógico
        </Text>

        <Text style={styles.description}>
          Cuidar, acompanhar e transformar.
        </Text>
      </Animated.View>

      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>
          Preparando sua experiência...
        </Text>

        <View style={styles.progressBarBg}>
          <Animated.View
            style={[
              styles.progressBarFill,
              { width: widthInterpolated },
            ]}
          />
        </View>

        <Text style={styles.footer}>
          PSIF • EDUCAÇÃO E CUIDADO
        </Text>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#183B60',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    overflow: 'hidden',
  },

  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  decorCircleTop: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(135, 197, 255, 0.07)',
    top: -120,
    right: -100,
  },

  decorCircleBottom: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(135, 197, 255, 0.06)',
    bottom: -150,
    left: -130,
  },

  iconWrapper: {
    width: 116,
    height: 116,
    borderRadius: 34,
    backgroundColor: '#DCEEFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },

  iconInner: {
    width: 88,
    height: 88,
    borderRadius: 27,
    backgroundColor: '#87C5FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconText: {
    fontSize: 54,
    fontWeight: '800',
    color: '#183B60',
  },

  title: {
    fontSize: 38,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 5,
    marginBottom: 14,
  },

  divider: {
    width: 45,
    height: 3,
    borderRadius: 3,
    backgroundColor: '#87C5FF',
    marginBottom: 18,
  },

  subtitle: {
    fontSize: 17,
    color: '#E4F1FF',
    textAlign: 'center',
    lineHeight: 26,
    fontWeight: '500',
  },

  description: {
    fontSize: 13,
    color: '#AFCDEB',
    marginTop: 14,
    letterSpacing: 0.5,
  },

  loadingContainer: {
    position: 'absolute',
    bottom: 55,
    width: '75%',
    alignItems: 'center',
  },

  loadingText: {
    fontSize: 12,
    color: '#DCEBFA',
    marginBottom: 14,
    letterSpacing: 0.4,
  },

  progressBarBg: {
    width: '100%',
    height: 5,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.20)',
    overflow: 'hidden',
  },

  progressBarFill: {
    height: '100%',
    backgroundColor: '#87C5FF',
    borderRadius: 10,
  },

  footer: {
    fontSize: 9,
    color: '#91B6D9',
    letterSpacing: 2,
    marginTop: 18,
  },
});
