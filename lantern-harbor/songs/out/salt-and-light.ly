\version "2.24.3"
\language "english"
\header {
  title = "Salt and Light"
  subtitle = "Main title theme · a sea shanty for everyone"
  composer = "Words and music: Lantern Harbor"
  tagline = "Lantern Harbor · Soli Deo Gloria"
}
\paper { #(set-paper-size "letter") top-margin = 12 bottom-margin = 12 left-margin = 16 right-margin = 16
  ragged-last-bottom = ##t system-system-spacing.basic-distance = #16 }
chordsPart = \chordmode { \partial 4 a4 | d1 | d1 | g1 | a1 | d1 | b1:m | g1 | a2 d2 | d1 | d2. a4 | a1 | a1 | g1 | d1 | g2 a2 | a1 | b1:m | g2 a2 | d1 | d1 }
melody = { \clef treble \key d \major \time 4/4 \tempo 4 = 116  \partial 4 
  \sectionLabel \markup \bold "Verse · Captain Beacon" a8 a8 | d'4 e'8 fs'8 a'4 a'8 b'8 | a'4 fs'4 d'4 a8 a8 | d'4 e'4 fs'4 g'8 fs'8 | g'4 fs'4 e'4 a8 a8 | d'4 e'4 fs'4 a'8 a'8 | b'4 a'4 fs'4 d'8 e'8 | fs'4 fs'4 a'4 g'8 fs'8 | e'4 e'4 d'4 a'8 a'8 | \sectionLabel \markup \bold "Chorus · Beacon calls, everyone echoes" d''4 d''8 cs''8 b'2 | d''4 d''8 cs''8 b'4 a'8 a'8 | cs''4 cs''8 b'8 a'2 | cs''4 cs''8 b'8 a'4 fs'8 g'8 | a'4 b'8 a'8 g'8 fs'8 e'4 | d'2. a'8 a'8 | d''4 cs''8 b'8 a'4 fs'4 | r4 a'8 a'8 b'4 cs''4 | d''4 cs''4 b'2 | a'4 d''4 cs''4 b'4 | a'4 d''2 r4 | fs'4 a'4 d''2 r2 \bar "|." }
\score {
  <<
    \new ChordNames \chordsPart
    \new Staff { \new Voice = "mel" \melody }
    \new Lyrics \lyricsto "mel" { "There's" "a" "town" "on" "a" "hill" "by" "the" "deep" "blue" "sea," "where" "the" "lamps" "shine" "out" "for" "the" "ships" "to" "see;" "when" "the" "night" "comes" "down" "and" "the" "cold" "winds" "blow," "ev" -- "ery" "lit" -- "tle" "light" "has" "a" "place" "to" "glow!" "You're" "the" "salt" "of" "the" "earth!" "(Salt" "of" "the" "earth!)" "You're" "the" "light" "of" "the" "world!" "(Light" "of" "the" "world!)" "Don't" "you" "hide" "it" "in" "a" "bas" -- "ket," "no!" "Lift" "it" "high" "and" "let" "it" "glow," "till" "the" "whole" "wide" "world" "will" "know" "our" "Fa" -- "ther" "in" "hea" -- "ven!" "(Salt" "and" "light!)" }
  >>
  \layout { indent = 0 \context { \Score \override SpacingSpanner.base-shortest-duration = #(ly:make-moment 1/16) } }
}
