package com.example.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val LightColorScheme = lightColorScheme(
    primary = RoyalBlue,
    onPrimary = Color.White,
    primaryContainer = SoftBlueContainer,
    onPrimaryContainer = OnSoftBlueContainer,
    secondary = RoyalBlueDark,
    onSecondary = Color.White,
    secondaryContainer = SoftBlueContainer,
    onSecondaryContainer = OnSoftBlueContainer,
    tertiary = AccentCyan,
    onTertiary = Color.White,
    background = BackgroundSlate,
    onBackground = TextPrimary,
    surface = SurfaceWhite,
    onSurface = TextPrimary,
    surfaceVariant = SurfaceSecondary,
    onSurfaceVariant = TextSecondary,
    outline = BorderSubtle,
    outlineVariant = BorderSubtle
)

private val DarkColorScheme = darkColorScheme(
    primary = RoyalBlueLight,
    onPrimary = Color.White,
    primaryContainer = Color(0xFF1E3260),
    onPrimaryContainer = Color(0xFFD4E2FF),
    secondary = RoyalBlue,
    onSecondary = Color.White,
    background = Color(0xFF0F1523),
    onBackground = Color(0xFFF1F5F9),
    surface = Color(0xFF161F33),
    onSurface = Color(0xFFF1F5F9),
    surfaceVariant = Color(0xFF1F2B45),
    onSurfaceVariant = Color(0xFFB0BDD4),
    outline = Color(0xFF2C3B5A),
    outlineVariant = Color(0xFF23304A)
)

@Composable
fun MyApplicationTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit,
) {
    // Explicit clean styling based on the design screenshot
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme
    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        content = content
    )
}
