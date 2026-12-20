---
name: Safra 2026 · Serra Gaúcha
aliases: [Safra 2026]
tags: [safra, registro]
tipo: registro
maturity: evergreen
reviewed: true
regiao: Serra Gaúcha
autor: Enologia
created: 2026-03-02
updated: 2026-04-12
colhida_em: 2026-02-24
resumo: Registro completo da safra 2026 na Serra Gaúcha, com a curva de maturação, a decisão de colheita e o que mudou no protocolo.
---

A safra em que a chuva chegou antes do IPT. O registro existe para que a decisão tomada com pressa possa ser lida com calma no ano seguinte.

```contents
headings:
  title: Sumário
figures:
  title: Figuras
tables:
  title: Tabelas
listings:
  title: Listagens
equations:
  title: Equações
print:
  place: start
```

> [!tip] O registro é a medida
> Tudo em [[Vinificação em tinto]] é intenção até uma página como esta trazer um número.

# Curva

| Semana | °Brix | IPT | Nota |
| --- | --- | --- | --- |
| 3 fev | 19,4 | 38 | Casca ainda verde |
| 10 fev | 21,1 | 47 | Curva subindo |
| 17 fev | 22,0 | 55 | Chuva anunciada |
| 24 fev | 22,3 | 58 | Antecipada, contra [[Vinificação em tinto]] |

Table: A curva de maturação, semana a semana

![Curva de maturação 2026|300x180](../assets/curva-2026.png)

Figure: A mesma curva, desenhada pelo laboratório

A caderneta do campo, copiada como foi anotada, sem colunas, porque quem anota no vinhedo não para para alinhar nada:[^caderneta]

```
24/02 06h10  quadra 3  22,3 brix  IPT 58  chuva às 15h
24/02 06h40  quadra 5  22,0 brix  IPT 56  bagas murchas na face oeste
24/02 07h05  decisão: colher 3 e 5 hoje, 7 amanhã cedo
```

Listing: A caderneta de campo na manhã de 24 de fevereiro

A decisão daquela manhã, desenhada:

```mermaid
flowchart LR
  Chuva[Chuva anunciada para as 15h] --> Leitura[IPT 58 nas quadras 3 e 5]
  Leitura --> Colher[Colher 3 e 5 no dia 24]
  Leitura --> Esperar[Colher 7 no dia 25]
```

Figure: A decisão de colheita do dia 24

Colhemos com IPT 58 e não com os 62 de [[Índice de Polifenóis Totais#^faixa-de-guarda]]. ^decisao-2026

As leituras de todas as quadras, da caderneta e do laboratório, são linhas da tabela `leituras`, e não desta página. O bloco abaixo pergunta pelas três semanas antes da colheita, sem a quadra 7, que foi colhida no dia seguinte, e soma a chuva do período no rodapé:

```table
table: leituras
title: Leituras das três semanas antes da colheita
columns: data "Data", quadra "Quadra", brix "Brix (°)", ipt "IPT", chuva_mm "Chuva (mm)"
where: data:2026-02-03..2026-02-24 -quadra:7
sort: data desc, quadra
page: 10
total: chuva_mm
```

A nota guarda a pergunta, e a tabela as respostas: uma leitura corrigida no laboratório muda o que esta página mostra sem que ninguém reescreva a nota.

A meta escrita no protocolo era ~~62~~ 58 depois da chuva do dia 17, e o número riscado é o que valia quando a safra começou. O boletim que anunciou a chuva está em https://boletim.example.org/serra-gaucha, fora deste caderno: um endereço solto é link na página e nunca aresta no grafo.

:::{style}
---
headings: center
text: justify
---
# O que deu errado

A remontagem do dia 26 foi feita por calendário, e não pela curva,[^caderneta] como o passo 4 já mandava não fazer.[^passo4] O passo 4 do protocolo ganhou a frase que faltava por causa disso, e [a curva](#curva) mostra o dia em que ela já pedia outra coisa.

:::

A perda de estrutura estimada foi de $4\%$ sobre a média das três safras anteriores, calculada como

$$
P = 1 - \frac{IPT_{colheita}}{IPT_{alvo}}
$$

Equation: Perda de estrutura em relação ao alvo

# O que tentamos escrever e não deu

- **Fórmula com subscrito.** `H~2~O` e `m^2^` não são notação aqui, então nada acontece com eles: ficam na página exatamente com esses caracteres. O perfil não lista forma para nenhum dos dois, e o que ele não lista pode ser desenhado e nunca significa nada. Escreva o caractere real, ou uma fórmula: $H_2O$ e $m^2$.
- **Um aviso em HTML.** `<div class="aviso">` é guardado e mostrado como
  texto, nunca renderizado. Use um callout, como esta página faz acima.
- **Um resumo no frontmatter.** O `resumo` lá em cima passa de quarenta caracteres, então é lido e descartado em vez de virar uma categoria de um item só. O mesmo vale para um `title:`, que aqui é atributo comum e não dá nome a nada: o nome de uma nota é o `name:` dela, e só.

Relacionado: [[Cabernet Sauvignon#Na Serra Gaúcha]].

[^caderneta]: A caderneta de campo da safra 2026, folhas 12 a 15, guardada com os laudos do laboratório.
[^passo4]: O passo 4 de [[Vinificação em tinto]] dizia "quando a curva achatar" desde 2025; faltava dizer "e não quando o cronograma disser".

```properties
keys: regiao, colhida_em, autor
title: Registro
screen: none
print:
  place: end
```
