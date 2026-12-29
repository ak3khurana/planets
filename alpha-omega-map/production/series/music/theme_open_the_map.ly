\version "2.24.0"
\header {
  title = "Open the Map!"
  subtitle = "Main title theme · The Alpha & Omega Map"
  composer = "Melody draft for the series composer"
  poet = "Lyrics: series writers"
  copyright = "Original song for The Alpha & Omega Map. Demo melody: free for the production to arrange."
  tagline = ##f
}
\paper { #(set-paper-size "letter") indent = 0 }

global = { \key d \major \time 4/4 \tempo "Bright, bouncy" 4 = 140 }

melody = \relative c'' {
  \global
  % shout bar
  r4^\markup { \italic "(kids shout) Open the Map!" } r4 r8
  % pickup: In the be-
  a8 a8 b8 |
  % L1
  d4 a8 b8 a4 fis8 e8 |
  d2. a'4 |
  % L2
  d4. cis8 b4 a8 b8 |
  a4 g8 fis8 e2 |
  % L3
  fis4 fis8 g8 a4 b4 |
  d4 b4 a8 g8 a8 a8 |
  % L4
  b4 a4 g4 fis8 e8 |
  fis4 g4 a2 |
  % Chorus L5
  d4 a4 b8 d4 a8 |
  r8 b8 d4 cis8 b8 a4 |
  % L6
  fis8 b4 a8 b8 d4 b8 |
  a8 cis4 b8 a8 cis4. |
  % L7
  d4 d8 cis8 b4 a8 b8 |
  d4 b8 a8 a2 |
  % L8
  b4 a8 b8 cis4 b8 cis8 |
  d1 \bar "|."
}

words = \lyricmode {
  In the be -- gin -- ning, be -- fore there was time,
  God spoke His Word and the light came to shine.
  Fol -- low the scar -- let thread, page af -- ter page, the
  tru -- est sto -- ry in ev -- ery age!
  Al -- pha! O -- me -- ga! The First and the Last!
  His Word for the fu -- ture, His Word from the past.
  O -- pen the Map, let the true sto -- ry start:
  hide His Word deep in your heart!
}

harmonies = \chordmode {
  r2. r4
  d1 | g2. a4 | d2 b2:m | a1 |
  d2 g2 | g2 a2 | b2:m g2 | a1:7 |
  d1 | g2 a2 | b2:m g2 | a1 |
  d2 g2 | d2 a2 | g2 a2 | d1 |
}

\score {
  <<
    \new ChordNames { \harmonies }
    \new Voice = "lead" { \melody }
    \new Lyrics \lyricsto "lead" { \words }
  >>
  \layout { }
}

% ---- MIDI demo: melody, piano chords, bass
\score {
  <<
    \new Staff \with { midiInstrument = "flute" } { \melody }
    \new Staff \with { midiInstrument = "acoustic grand" } {
      \global \chordmode { r2. r4 d1 | g2. a4 | d2 b2:m | a1 | d2 g2 | g2 a2 | b2:m g2 | a1:7 |
                           d1 | g2 a2 | b2:m g2 | a1 | d2 g2 | d2 a2 | g2 a2 | d1 | }
    }
    \new Staff \with { midiInstrument = "acoustic bass" } {
      \global \clef bass \relative c {
        r2. r4 | d4 a' d, a' | g4 d' g, a | d4 a b fis | a4 e a e |
        d4 a' g d | g4 d a' e | b4 fis' g d | a4 e' a, cis |
        d4 a' d, a' | g4 d a' e | b4 fis' g d | a4 e' a, e' |
        d4 a' g d | d4 a' a, e' | g4 d a' e | d1 |
      }
    }
  >>
  \midi { }
}
