\version "2.24.0"
\header {
  title = "The Heavens Declare"
  subtitle = "Memory Verse Song · Psalm 19:1 (KJV) · with Eb the elephant"
  composer = "Melody draft for the series composer"
  copyright = "Words: Psalm 19:1, King James Version (public domain in the US). Demo melody: free for the production to arrange."
  tagline = ##f
}
\paper { #(set-paper-size "letter") indent = 0 }

% Actions: "The heavens" arms sweep up and wide (WHOOSH); "declare" hands cupped round the mouth;
% "the glory of God" point up, point, point; "and the firmament" arms spread flat like a sky (spread it wide);
% "sheweth his handywork" hold out both hands, fingers wiggling like rain (pitter-patter); "Psalm nineteen, one!" stomp.

global = { \key d \major \time 4/4 \tempo "Bright, bouncy" 4 = 112 }

melody = {
  \global
  \partial 8 a8 |
  d'4 fis'8 r8 r4^\markup { \bold "whoosh!" } e'8 fis'8 ~ |
  fis'4 r4 r4 a'8 b'8 |
  a'8 fis'8 d''4 r4^\markup { \bold "point!" } r4^\markup { \bold "point!" } |
  d'8 e'8 fis'4 g'8 a'8 r4^\markup { \italic "(spread it wide)" } |
  r4 r4 b'8 a'8 g'8 fis'8 |
  e'8 d'8 ~ d'4 r4^\markup { \bold "pitter-" } r4^\markup { \bold "patter!" } |
  a'4 b'8 a'8 d''4 r4^\markup { \bold "stomp!" } |
  r2^\markup { \italic "(cheer!)" } r4 r8 a8 |
  d'4 fis'8 e'8 fis'4 a'8 b'8 |
  a'8 fis'8 d''4 r8 d'8 e'8 fis'8 |
  g'8 a'4 b'8 a'8 g'8 fis'8 e'8 |
  d'2. r4 \bar "|."
}

words = \lyricmode {
  The hea -- vens de -- clare __
  the glo -- ry of God!
  And the fir -- ma -- ment
  shew -- eth his han -- dy -- work! __
  Psalm nine -- teen, one!
  The hea -- vens de -- clare the glo -- ry of God;
  and the fir -- ma -- ment shew -- eth his han -- dy -- work!
}

harmonies = \chordmode {
  \partial 8 r8
  d1 | d2 g2 | d1 | g1 | e2:m a2 | d1 | a2 d2 | d1 |
  d2 g2 | d1 | g2 a2 | d1 |
}

\score {
  <<
    \new ChordNames { \harmonies }
    \new Voice = "lead" { \melody }
    \new Lyrics \lyricsto "lead" { \words }
  >>
  \layout { }
}

\score {
  <<
    \new Staff \with { midiInstrument = "clarinet" } { \melody }
    \new Staff \with { midiInstrument = "acoustic grand" } {
      \global \chordmode { \partial 8 r8 d1 | d2 g2 | d1 | g1 | e2:m a2 | d1 | a2 d2 | d1 | d2 g2 | d1 | g2 a2 | d1 | }
    }
    \new Staff \with { midiInstrument = "tuba" } {
      \global \clef bass {
        \partial 8 r8 |
        d4 a,4 d4 a,4 | d4 a,4 g,4 d4 | d4 a,4 d4 a,4 | g,4 d4 g,4 d4 |
        e4 b,4 a,4 e4 | d4 a,4 d4 a,4 | a,4 e4 d4 a,4 | d4 a,4 d4 r4 |
        d4 a,4 g,4 d4 | d4 a,4 d4 a,4 | g,4 d4 a,4 e4 | d4 a,4 d2 |
      }
    }
  >>
  \midi { }
}
