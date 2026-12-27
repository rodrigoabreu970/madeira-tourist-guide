# Madeira Tourist Guide

Guia web para planear uma viagem à Madeira, com roteiros por dia, locais, levadas e transportes. Está disponível em português, inglês, alemão, francês e polaco.

**[Abrir o guia](https://rodrigoabreu970.github.io/madeira-tourist-guide/)**

![Página inicial do guia, com a Ponta de São Lourenço ao pôr do sol](imagem.jpg)

## O problema

A informação para visitar a ilha está espalhada por muitos sites: horários de autocarros, estado das levadas, reservas e locais. O guia junta-a num roteiro ajustado aos dias, à zona, ao transporte e aos interesses de cada pessoa.

## Funcionalidades

- **Roteiro automático:** sugestões por dia, conforme a zona, os interesses e se há carro
- **Roteiro manual:** escolha e ordenação dos locais em cada dia
- **Exploração:** locais filtrados por zona e por tipo de visita
- **Transportes e levadas:** ligações para horários, estado dos percursos e reservas nas fontes oficiais
- **Alternativa para chuva**

## Desafios técnicos

| Desafio | Solução |
|---|---|
| Não sugerir um local num dia em que está fechado | O gerador cruza a data de cada dia com os dias de abertura do catálogo. |
| Quem não tem carro tem opções diferentes | Cada local guarda o acesso com e sem carro, e a sugestão muda conforme a escolha. |
| Manter cinco línguas coerentes | Os textos estão separados do código, num ficheiro de traduções. |

## Tecnologias

HTML, CSS e JavaScript, sem framework.

Projeto em desenvolvimento, de [Rodrigo Abreu](https://github.com/rodrigoabreu970) e [Luís Diogo](https://github.com/luisdiogo15). Este repositório contém a versão publicada do site. O desenvolvimento acontece num repositório privado.

## Fotografias

As fotografias pertencem aos respetivos autores e são usadas ao abrigo das licenças indicadas junto de cada imagem no site e em [assets/photos/README.md](assets/photos/README.md).

## Informação de viagem

Horários, estados de percursos e acessos foram consultados nas fontes oficiais indicadas no site, nas datas registadas. Confirma sempre a informação nas fontes oficiais antes de sair.
